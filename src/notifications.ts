import React from "react";
import { AppState, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Application from "expo-application";
import Constants from "expo-constants";
import * as Crypto from "expo-crypto";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { useBlockli, useRegisterDevice } from "@blocklienterprise/runtime";

import { DEVICE_ID_KEY } from "./config";

// Push notifications: once a member is signed in, this phone is registered so the
// app's owner can send it pushes. The SDK sends the registration to the right
// place for the app's mode (the WordPress site, or Blockli Studio for apps without
// one) and skips it when nothing has changed since the last time.

// Show pushes that arrive while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

// This install's id: made once and kept on the phone (a reinstall makes a new one).
async function deviceId(): Promise<string> {
  const saved = await AsyncStorage.getItem(DEVICE_ID_KEY);
  if (saved) return saved;
  const created = Crypto.randomUUID();
  await AsyncStorage.setItem(DEVICE_ID_KEY, created);
  return created;
}

async function hardwareId(): Promise<string | undefined> {
  try {
    if (Platform.OS === "ios") return (await Application.getIosIdForVendorAsync()) || undefined;
    if (Platform.OS === "android") return Application.getAndroidId() || undefined;
  } catch {
    // Not available here; the registration works without it.
  }
  return undefined;
}

// Why this phone has no push token. The phone is still registered without one.
type NoToken = "simulator" | "permission-denied" | "no-project-id" | "token-failed";

// Problems are logged with a "[push]" prefix (never the token itself), so when a
// phone gets no notifications the device logs say which step stopped it.
function logPushProblem(step: string, detail?: unknown) {
  const message = detail instanceof Error ? detail.message : detail ? String(detail) : "";
  console.warn(`[push] ${step}${message ? `: ${message}` : ""}`);
}

// Asks once for permission, then returns this phone's push token, or why there is
// none: a simulator, permission denied, no project id yet, or Expo refused.
async function pushToken(): Promise<{ token?: string; missing?: NoToken }> {
  if (!Device.isDevice) return { missing: "simulator" };
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Notifications",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") ({ status } = await Notifications.requestPermissionsAsync());
  if (status !== "granted") {
    // The member's choice, not a setup problem: noted quietly.
    console.info("[push] notifications are turned off for this app on this phone");
    return { missing: "permission-denied" };
  }
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) {
    logPushProblem("no EAS project id in this build, so no push token");
    return { missing: "no-project-id" };
  }
  try {
    return { token: (await Notifications.getExpoPushTokenAsync({ projectId })).data };
  } catch (error) {
    logPushProblem("could not get a push token", error);
    return { missing: "token-failed" };
  }
}

const RETRY_DELAYS_MS = [30_000, 120_000, 600_000];

/** Registers this phone while a member is signed in: again when its push token changes, when the app comes back on screen, and a few times after a failure. */
export function usePushRegistration() {
  const { authUser } = useBlockli();
  const { registerDevice } = useRegisterDevice();
  const signedIn = Boolean(authUser);

  React.useEffect(() => {
    if (!signedIn) return undefined;
    let live = true;

    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;
    // One attempt at a time: a call while one is running asks for one more
    // run after it, instead of a second attempt (and a second retry timer).
    let running = false;
    let again = false;

    // Returns true when the phone is registered with a push token, or when there
    // is nothing a retry could fix (a simulator, or pushes turned off; coming back
    // to the app checks again, in case the member turned them on in Settings).
    async function register(): Promise<boolean> {
      const [uuid, push, hardware] = await Promise.all([deviceId(), pushToken(), hardwareId()]);
      if (!live) return true;
      const result = await registerDevice({
        uuid,
        expoPushToken: push.token,
        hardwareId: hardware,
        platform: Platform.OS,
        deviceModel: Device.modelName || undefined,
        appVersion: Application.nativeApplicationVersion || undefined,
        nativeBuild: Application.nativeBuildVersion || undefined,
      });
      if (!result.ok) {
        logPushProblem("registering this phone failed", `${result.status || "no answer"} ${result.error || ""}`.trim());
        return false;
      }
      return push.missing !== "token-failed";
    }

    // Tries now; after a failure, tries again a few times, waiting longer each
    // time (30 s, 2 min, 10 min). The SDK sends nothing when the registration
    // hasn't changed, so trying again is cheap.
    function run() {
      if (retryTimer) clearTimeout(retryTimer);
      retryTimer = undefined;
      if (running) {
        again = true;
        return;
      }
      running = true;
      register()
        .catch((error) => {
          logPushProblem("registering this phone failed", error);
          return false;
        })
        .then((done) => {
          running = false;
          if (!live) return;
          if (again) {
            // Asked again while this one ran (new token, back on screen): run
            // that request now rather than scheduling a retry for this one.
            again = false;
            run();
            return;
          }
          if (done) {
            failures = 0;
            return;
          }
          const wait = RETRY_DELAYS_MS[failures];
          failures += 1;
          if (wait !== undefined) retryTimer = setTimeout(run, wait);
        });
    }

    run();
    // The token changed: read the new one in Expo's format and register again.
    // On iPhone, every token request (each run asks for one) also fires this event,
    // even when the token is the same, so only a different token counts. The first
    // event is the answer to this app's own request: it is only noted.
    let lastDeviceToken: string | undefined;
    const tokenSubscription = Notifications.addPushTokenListener((event) => {
      const token = typeof event.data === "string" ? event.data : JSON.stringify(event.data);
      const known = lastDeviceToken;
      lastDeviceToken = token;
      if (known !== undefined && known !== token) run();
    });
    // Back on screen: try again (fresh retries), e.g. after a network failure or
    // after the member turned notifications on in Settings.
    const appStateSubscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") return;
      failures = 0;
      run();
    });
    return () => {
      live = false;
      if (retryTimer) clearTimeout(retryTimer);
      tokenSubscription.remove();
      appStateSubscription.remove();
    };
  }, [signedIn, registerDevice]);
}

/** Call before signing out, so this phone stops getting the member's pushes. */
export function useForgetPhone() {
  const { removeDevice } = useRegisterDevice();
  return React.useCallback(async () => {
    try {
      await removeDevice(await deviceId());
    } catch {
      // Signing out goes ahead either way.
    }
  }, [removeDevice]);
}
