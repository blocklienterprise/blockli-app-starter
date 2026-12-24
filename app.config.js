// Dynamic Expo config. Blockli Studio injects the app's identity at build time
// (name, slug, owner, bundle identifiers, associated domain, project id), so this
// file only reads those values. Never hardcode them here or in app.json.
//
// Clerk sign-in is set in Studio (Setup › Sign-in); Studio passes the publishable key
// as EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY and the Clerk plugin is added below.
//
// Social sign-in is switched on in WordPress. Studio reads that setting and passes
// it to the build as the BLOCKLI_ENABLE_* flags below; this file turns each flag
// into the native setup that provider needs.
const enabled = (value) => /^(1|true|yes|on)$/i.test(String(value || "").trim());
const list = (value) =>
  String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
const pluginName = (plugin) => (Array.isArray(plugin) ? plugin[0] : plugin);

module.exports = ({ config }) => {
  const easProjectId =
    process.env.EXPO_PROJECT_ID || config?.extra?.eas?.projectId || "";
  const iosBundleIdentifier = process.env.BLOCKLI_IOS_BUNDLE_IDENTIFIER;
  const androidPackage = process.env.BLOCKLI_ANDROID_PACKAGE;
  const associatedDomain = process.env.BLOCKLI_ASSOCIATED_DOMAIN;

  const appleSignIn = enabled(process.env.BLOCKLI_ENABLE_APPLE_AUTH);
  const googleSignIn = enabled(process.env.BLOCKLI_ENABLE_GOOGLE_SIGN_IN);
  // One URL scheme per Google iOS client ID. The first configures the plugin; all
  // of them are registered so Google can return to the app after sign-in.
  const googleUrlSchemes = googleSignIn
    ? list(process.env.BLOCKLI_GOOGLE_IOS_URL_SCHEMES)
    : [];

  const plugins = (config.plugins || []).filter(
    (plugin) =>
      pluginName(plugin) !== "expo-apple-authentication" &&
      pluginName(plugin) !== "@react-native-google-signin/google-signin" &&
      pluginName(plugin) !== "@clerk/expo",
  );
  if (appleSignIn) plugins.push("expo-apple-authentication");
  // Clerk sign-in (Studio: Setup › Sign-in) needs Clerk's native setup, which also
  // lets Clerk's sign-in page return to the app. Apple sign-in through Clerk is only
  // set up when Apple sign-in is on for the app.
  const clerkSignIn = Boolean(String(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || "").trim());
  if (clerkSignIn) plugins.push(["@clerk/expo", { appleSignIn }]);
  if (googleUrlSchemes.length) {
    plugins.push([
      "@react-native-google-signin/google-signin",
      { iosUrlScheme: googleUrlSchemes[0] },
    ]);
  }

  const infoPlist = {
    ...(config.ios?.infoPlist || {}),
    ITSAppUsesNonExemptEncryption: false,
  };
  if (googleUrlSchemes.length > 1) {
    infoPlist.CFBundleURLTypes = [
      ...(infoPlist.CFBundleURLTypes || []),
      { CFBundleURLSchemes: googleUrlSchemes.slice(1) },
    ];
  }

  return {
    ...config,
    name: process.env.EXPO_APP_NAME || config.name,
    slug: process.env.EXPO_APP_SLUG || config.slug,
    owner: process.env.EXPO_OWNER || config.owner,
    ios: {
      ...config.ios,
      ...(iosBundleIdentifier ? { bundleIdentifier: iosBundleIdentifier } : {}),
      ...(associatedDomain
        ? { associatedDomains: [`applinks:${associatedDomain}`] }
        : {}),
      ...(appleSignIn ? { usesAppleSignIn: true } : {}),
      infoPlist,
    },
    android: {
      ...config.android,
      ...(androidPackage ? { package: androidPackage } : {}),
    },
    plugins,
    extra: {
      ...config.extra,
      buildVariant: process.env.BLOCKLI_BUILD_VARIANT || "production",
      eas: {
        ...(config.extra?.eas || {}),
        projectId: easProjectId,
      },
    },
  };
};
