import React from "react";
import { Platform } from "react-native";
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

/** Registers this phone while a member is signed in, and again when its push token changes. */
export function usePushRegistration() {
  const { authUser } = useBlockli();
  const { registerDevice } = useRegisterDevice();
  const signedIn = Boolean(authUser);

  React.useEffect(() => {
    if (!signedIn) return undefined;
    let live = true;

    async function register() {
      const [uuid, push, hardware] = await Promise.all([deviceId(), pushToken(), hardwareId()]);
      if (!live) return;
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
      }
    }

    const run = () => register().catch((error) => logPushProblem("registering this phone failed", error));
    run();
    // The token changed: read the new one in Expo's format and register again.
    const subscription = Notifications.addPushTokenListener(run);
    return () => {
      live = false;
      subscription.remove();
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
