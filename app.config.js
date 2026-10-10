// Dynamic Expo config. Blockli Studio injects the app's identity at build time
// (name, slug, owner, bundle identifiers, associated domain, project id), so this
// file only reads those values. Never hardcode them here or in app.json.
module.exports = ({ config }) => {
  const easProjectId =
    process.env.EXPO_PROJECT_ID || config?.extra?.eas?.projectId || "";
  const iosBundleIdentifier = process.env.BLOCKLI_IOS_BUNDLE_IDENTIFIER;
  const androidPackage = process.env.BLOCKLI_ANDROID_PACKAGE;
  const associatedDomain = process.env.BLOCKLI_ASSOCIATED_DOMAIN;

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
      infoPlist: {
        ...(config.ios?.infoPlist || {}),
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      ...config.android,
      ...(androidPackage ? { package: androidPackage } : {}),
    },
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
