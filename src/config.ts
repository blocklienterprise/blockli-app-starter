// Blockli Studio injects the app's config URL when it builds or previews this
// project. Never hardcode a site, tenant or local URL here.
export const CONFIG_URL = process.env.EXPO_PUBLIC_BMA_CONFIG_URL || "";

// Set by Studio for development setups where the site is reached through a tunnel:
// the site's own config still names its local address, so the app is told to use the
// address the config came from instead. Off for normal apps.
export const REWRITE_ORIGINS = process.env.EXPO_PUBLIC_BMA_REWRITE_ORIGINS === "true";

// Where the SDK keeps the saved sign-in on the device.
export const STORAGE_KEYS = {
  authToken: "blockli_mobile.auth_token",
  authUser: "blockli_mobile.auth_user",
  configUrl: "blockli_mobile.config_url",
  username: "blockli_mobile.username",
};
