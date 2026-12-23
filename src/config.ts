// What Blockli Studio builds into the app. Never hardcode a site, tenant or local
// URL here: Studio supplies these when it builds or previews this project.
//
// Which of the two is set depends on the app's mode in Studio (Setup › App mode):
//   WordPress apps                 CONFIG_URL: the app's settings come from the site.
//   Hybrid and standalone apps     BUILT_IN_SETTINGS: the settings are built into the
//                                  app, so it never has to download them.
export const CONFIG_URL = process.env.EXPO_PUBLIC_BMA_CONFIG_URL || "";

function parseSettings(value: string | undefined): Record<string, unknown> | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export const BUILT_IN_SETTINGS = parseSettings(process.env.EXPO_PUBLIC_BLOCKLI_SETTINGS);

// Set when the app signs members in with Clerk (Studio: Setup › Sign-in). Only the
// publishable key goes in the app; the secret key never does.
export const CLERK_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY || "";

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

// Where this phone's install id is kept, for push notifications.
export const DEVICE_ID_KEY = "blockli_mobile.device_id";
