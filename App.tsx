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
import { usePushRegistration } from "./src/notifications";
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
  // Before the app's settings load there are no translations yet, so these
  // show their English default; the keys let a translated build replace them.
  const { t } = useTranslation();

  if (!CONFIG_URL && !BUILT_IN_SETTINGS) {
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

  if (!session.sessionRestored || !providerProps.config) {
    return (
      <ScreenState
        busy={session.loadingConfig || !session.configError}
        title={
          session.configError
            ? t("boot.loadFailed", { defaultValue: "Could not load the app" })
            : t("boot.loading", { defaultValue: "Loading" })
        }
        message={session.configError}
        actionLabel={session.configError ? t("boot.tryAgain", { defaultValue: "Try again" }) : undefined}
        onAction={() => session.fetchConfig(session.configUrl)}
      />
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
