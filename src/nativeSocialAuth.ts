import type * as AppleAuthenticationModule from "expo-apple-authentication";

// Apple and Google sign-in rely on native code that is only present in builds
// made after these packages were added. Loading them this way means an older
// build simply shows no social buttons instead of failing at startup.
function load<T>(loader: () => T): T | null {
  try {
    return loader();
  } catch {
    return null;
  }
}

export const AppleAuthentication = load(
  () => require("expo-apple-authentication") as typeof AppleAuthenticationModule,
);

const GoogleSignin = load(
  () => require("@react-native-google-signin/google-signin").GoogleSignin as unknown,
);

// Handed to the SDK's session, which owns the whole sign-in flow: it decides which
// providers to offer, collects the provider token and exchanges it with WordPress.
export const nativeSocialAuth = {
  ...(AppleAuthentication ? { apple: AppleAuthentication } : {}),
  ...(GoogleSignin ? { google: GoogleSignin } : {}),
};
