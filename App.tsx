import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ClerkProvider, useAuth, useUser } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import {
  BlockliProvider,
  LocaleProvider,
  useBlockli,
  useBlockliSession,
  useClerkExternalAuth,
  useManagedBlockliProviderProps,
  usePushRegistration,
  useTranslation,
  useWordPressSite,
  type BlockliExternalAuth,
} from "@blocklienterprise/runtime";

import { ScreenState } from "./src/components/ScreenState";
import {
  BUILT_IN_SETTINGS,
  CLERK_PUBLISHABLE_KEY,
  CONFIG_URL,
  REWRITE_ORIGINS,
  STORAGE_KEYS,
} from "./src/config";
import { nativeSocialAuth } from "./src/nativeSocialAuth";
import { RootNavigator } from "./src/navigation/RootNavigator";
import "./src/notificationDisplay";
import { SessionProvider, type Session } from "./src/session";
import { ClerkSignInScreen } from "./src/screens/ClerkSignInScreen";
import { LoginScreen } from "./src/screens/LoginScreen";

// Shows the sign-in screen until the SDK reports a signed-in member. Apps that sign
// in with Clerk show Clerk's sign-in; the others show the WordPress sign-in.
function AuthGate({ session, usesClerk }: { session: Session; usesClerk: boolean }) {
  const { authUser } = useBlockli();
  const site = useWordPressSite();
  const { t } = useTranslation();
  usePushRegistration();

  if (!authUser) {
    if (usesClerk) return <ClerkSignInScreen />;
    if (site.connected) return <LoginScreen session={session} />;
    // No WordPress site and no Clerk: there is no sign-in to show yet.
    return (
      <ScreenState
        title={t("signIn.notSetUp.title", { defaultValue: "Sign-in isn't set up yet" })}
        message={t("signIn.notSetUp.message", {
          defaultValue: "Choose Clerk in Blockli Studio (Setup › Sign-in), or add your own sign-in to this app.",
        })}
      />
    );
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

// What shows before the app's settings have loaded. With no settings at all
// there are no translations, so the English defaults show.
function BootMessage({
  kind,
  busy,
  error,
  onRetry,
}: {
  kind: "notConnected" | "loading" | "loadFailed";
  busy?: boolean;
  error?: string;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  if (kind === "notConnected") {
    return (
      <ScreenState
        title={t("boot.notConnected.title", { defaultValue: "This app is not connected yet" })}
        message={t("boot.notConnected.message", {
          defaultValue:
            "Blockli Studio supplies the app's settings when it builds or previews this project. Start a preview from Studio to run it.",
        })}
      />
    );
  }
  return (
    <ScreenState
      busy={busy}
      title={
        kind === "loadFailed"
          ? t("boot.loadFailed", { defaultValue: "Could not load the app" })
          : t("boot.loading", { defaultValue: "Loading" })
      }
      message={error}
      actionLabel={kind === "loadFailed" ? t("boot.tryAgain", { defaultValue: "Try again" }) : undefined}
      onAction={onRetry}
    />
  );
}

// Loads the app's settings and restores any saved sign-in, then mounts
// <BlockliProvider> so every screen below it can use the SDK hooks. <LocaleProvider>
// loads the app's translated text for useTranslation().
function Boot({ externalAuth }: { externalAuth?: BlockliExternalAuth }) {
  const session = useBlockliSession({
    defaultConfigUrl: CONFIG_URL,
    envConfigUrl: CONFIG_URL,
    platformFallbackConfigUrl: CONFIG_URL,
    rewriteOrigins: REWRITE_ORIGINS,
    storage: AsyncStorage,
    storageKeys: STORAGE_KEYS,
    nativeSocialAuth,
    // Hybrid and standalone apps: the settings Studio built into the app.
    ...(BUILT_IN_SETTINGS ? { bundledConfig: BUILT_IN_SETTINGS } : {}),
    // Apps that sign in with Clerk: the SDK signs the member in through it.
    ...(externalAuth ? { externalAuth } : {}),
  });
  const providerProps = useManagedBlockliProviderProps({});

  if (!CONFIG_URL && !BUILT_IN_SETTINGS) {
    return <BootMessage kind="notConnected" />;
  }

  if (!session.sessionRestored || !providerProps.config) {
    return (
      // Hybrid and standalone apps have their settings built in, translations
      // included, so these messages are translated before the app loads too.
      <LocaleProvider config={BUILT_IN_SETTINGS ?? undefined}>
        <BootMessage
          kind={session.configError ? "loadFailed" : "loading"}
          busy={session.loadingConfig || !session.configError}
          error={session.configError}
          onRetry={() => session.fetchConfig(session.configUrl)}
        />
      </LocaleProvider>
    );
  }

  return (
    <BlockliProvider {...providerProps}>
      <LocaleProvider>
        <SessionProvider value={session}>
          <AuthGate session={session} usesClerk={Boolean(externalAuth)} />
        </SessionProvider>
      </LocaleProvider>
    </BlockliProvider>
  );
}

// Clerk sign-in: the adapter is built from Clerk's own hooks, under <ClerkProvider>,
// and handed to the session. The SDK does the rest (including signing the member in
// to the WordPress site too, for hybrid apps).
function ClerkBoot() {
  const externalAuth = useClerkExternalAuth({ auth: useAuth(), user: useUser() });
  return <Boot externalAuth={externalAuth} />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {CLERK_PUBLISHABLE_KEY ? (
        <ClerkProvider publishableKey={CLERK_PUBLISHABLE_KEY} tokenCache={tokenCache}>
          <ClerkBoot />
        </ClerkProvider>
      ) : (
        <Boot />
      )}
    </SafeAreaProvider>
  );
}
