import React from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  BlockliProvider,
  LocaleProvider,
  useBlockli,
  useBlockliSession,
  useManagedBlockliProviderProps,
} from "@blocklienterprise/runtime";

import { ScreenState } from "./src/components/ScreenState";
import { CONFIG_URL, REWRITE_ORIGINS, STORAGE_KEYS } from "./src/config";
import { nativeSocialAuth } from "./src/nativeSocialAuth";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { SessionProvider, type Session } from "./src/session";
import { LoginScreen } from "./src/screens/LoginScreen";

// Shows the login screen until the SDK reports a signed-in user.
function AuthGate({ session }: { session: Session }) {
  const { authUser } = useBlockli();

  if (!authUser) {
    return <LoginScreen session={session} />;
  }

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

// Loads the app's runtime config and restores any saved sign-in, then mounts
// <BlockliProvider> so every screen below it can use the SDK hooks. <LocaleProvider>
// loads the app's translated text for useTranslation().
function Boot() {
  const session = useBlockliSession({
    defaultConfigUrl: CONFIG_URL,
    envConfigUrl: CONFIG_URL,
    platformFallbackConfigUrl: CONFIG_URL,
    rewriteOrigins: REWRITE_ORIGINS,
    storage: AsyncStorage,
    storageKeys: STORAGE_KEYS,
    nativeSocialAuth,
  });
  const providerProps = useManagedBlockliProviderProps({});

  if (!CONFIG_URL) {
    return (
      <ScreenState
        title="This app is not connected yet"
        message="Blockli Studio supplies the app's configuration when it builds or previews this project. Start a preview from Studio to run it."
      />
    );
  }

  if (!session.sessionRestored || !providerProps.config) {
    return (
      <ScreenState
        busy={session.loadingConfig || !session.configError}
        title={session.configError ? "Could not load the app" : "Loading"}
        message={session.configError}
        actionLabel={session.configError ? "Try again" : undefined}
        onAction={() => session.fetchConfig(session.configUrl)}
      />
    );
  }

  return (
    <BlockliProvider {...providerProps}>
      <LocaleProvider>
        <SessionProvider value={session}>
          <AuthGate session={session} />
        </SessionProvider>
      </LocaleProvider>
    </BlockliProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Boot />
    </SafeAreaProvider>
  );
}
