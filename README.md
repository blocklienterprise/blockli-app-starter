# Blockli App Starter

A minimal TypeScript starting point for building your own mobile app on Blockli.
It gives you a working shell — sign-in, tabs, a list, a detail screen and an
account screen — and a folder for your own code. Everything else is yours to build.

This project is built, previewed and released through **Blockli Studio**. It is
not designed to run on its own: Studio supplies the app's identity, its
configuration, and access to the Blockli SDK.

## Your app's mode

One project covers every kind of app built from its own code. Choose the mode in
Studio (Setup › App mode); this code reads what Studio builds into the app and
adapts, so there is nothing to switch here.

| Mode | Settings come from | Members sign in with | WordPress screens |
|---|---|---|---|
| **WordPress** | Your WordPress site | WordPress (plus Apple and Google, if on) | Work as usual |
| **Hybrid** | Built into the app by Studio | Clerk, and the SDK signs them in to your site too | Work as usual |
| **Standalone** | Built into the app by Studio | Clerk | Show a "no site connected" placeholder |

- **Clerk sign-in** turns on when you set Clerk in Studio (Setup › Sign-in). The app
  then shows Clerk's sign-in page, which offers every sign-in method switched on in
  your Clerk dashboard. Only the publishable key goes in the app; never put Clerk's
  secret key in this repository. Register your iOS and Android apps in Clerk
  (Native applications) so its sign-in page can return to the app.
- **Your own APIs** are declared once in `src/custom-development/services.ts` and read
  with `useServiceQuery()`; the "Custom" tab shows an example.
- **Push notifications:** once a member signs in, the phone is registered so you can
  send it pushes (from your WordPress site, or from Studio's Push page for apps
  without one). The SDK's `usePushRegistration()` in `App.tsx` does this; there is
  nothing to set up.

## Getting started

1. **Copy this repository** into your own GitHub account (use it as a template, or fork it).
2. **Connect it in Studio.** In your app's repository settings, choose the custom
   repository option and enter your repository URL, an access token and the branch
   you want to work on.
3. **Create a development build** from Studio's Development page and install it on
   your device. You do this once, and again only when native code changes (see below).
4. **Start a live preview** from the same page and open it on your device.
5. **Turn on local sync.** Studio shows a command and a one-time token. Run the
   command from inside your local copy of this repository and paste the token when asked.

6. **Connect your coding agent.** On the same page, generate a token under
   "Connect Your Coding Agent", copy the Connection URL, and paste it into your
   agent's desktop app. See [Working with a coding agent](#working-with-a-coding-agent).

From then on, saving a file on your machine updates the app on your device within
a second or two.

## Working with a coding agent

Blockli Studio hosts an MCP server that teaches coding agents how to build on the
Blockli SDK: which hooks to use, what fields each item has, ready-made snippets,
and checks that catch mistakes before you ship. It can also read the runtime logs
from your live preview, so the agent can see what happened on your device.

To connect, generate a token on your app's Development page in Studio and copy the
**Connection URL** it gives you. Then add it as an MCP server in your agent's
desktop app:

- **Claude:** Customize > Connectors > Add custom connector, and paste the URL.
- **Codex:** Settings > MCP servers > Add server, choose Streamable HTTP, and paste the URL.
- **Cursor:** Cursor Settings > MCP > New MCP Server, and set the URL as the server's `url`.

The Blockli documentation has the full steps under Studio Cloud > Coding Agent (MCP).

The Connection URL contains your token, so it works like a password. Keep it in
your agent's settings, never in this repository. Each one only reaches the app it
was generated for, and you can revoke it from the same Studio page at any time.

`AGENTS.md` tells the agent to consult these tools before writing code.

## How local sync behaves

- **What is synced:** every file that differs from the commit the preview is
  running. That includes uncommitted edits, new files, and commits you have not
  pushed yet. Files ignored by git are never sent.
- **After you push:** the preview picks up the new commit and those files drop out
  of the sync on their own.
- **Branches:** work on the same branch the preview was started on. On a different
  branch the tool warns you and sends every difference between the two.
- **Limits:** 200 changed files, 512 KB per file, 2 MB in total.

## Changes that need a new development build

Local sync carries JavaScript, TypeScript and assets only. These files are
rejected, and changing them means creating a new development build in Studio:

- `package.json` and lockfiles (adding or updating a dependency)
- `app.json` and `app.config.js`
- anything under `ios/`, `android/`, `plugins/` or `targets/`

While one of these files has uncommitted changes, nothing else syncs either.
Commit and push the change, rebuild in Studio, then carry on.

## Project layout

```
App.tsx                     Starts the app: loads settings, restores sign-in, shows sign-in or tabs
assets/                     Placeholder icon and splash images. Studio replaces them with your branding
app.json, app.config.js     App settings. Identity values are left empty for Studio to fill in
src/
  config.ts                 What Studio builds into the app (settings, Clerk key), and storage key names
  session.tsx               Shares the sign-in session with every screen
  notificationDisplay.ts    How a push looks when it arrives while the app is open
  theme.ts                  Colours, spacing and type sizes
  navigation/               The tab bar and screen stack
  screens/                  Login, Clerk sign-in, Home (list), PostDetail, Account
  components/               Shared UI pieces
  lib/                      Small helpers
  custom-development/       Your code goes here, including services.ts for your own APIs
```

## Where to put your code

Start in `src/custom-development`. `ExampleScreen.tsx` is wired up as the
"Custom" tab; replace it, or add screens beside it and register them in
`src/navigation/FixedTabs.tsx`.

The tab bar has two modes, chosen by `TAB_BAR` in
`src/navigation/RootNavigator.tsx`:

- `"fixed"` (the default): the tabs declared in `FixedTabs.tsx`.
- `"site-menu"`: the tab bar and More menu set up for the app in WordPress,
  which can differ per member. It is already built; change the value to switch.
  `src/navigation/moduleScreens.tsx` then decides which screen each menu item
  opens. An item with no screen yet stays in the menu and shows a "not built yet"
  note in development, or an "isn't available yet" message in a released app.

The other screens are examples of the two patterns you will use most:

- **A list:** `src/screens/HomeScreen.tsx` uses `useCollection("posts")`. It reads
  the WordPress site, so in a standalone app it shows a placeholder instead.
- **A detail view:** `src/screens/PostDetailScreen.tsx` uses `useDetail("post", item)`.

## Apple and Google sign-in

The login screen shows "Continue with Apple" and "Continue with Google" when those
providers are switched on in your WordPress site's Blockli settings. There is
nothing to configure in this repository: Studio reads the setting at build time and
prepares the app, and the SDK handles the sign-in itself.

Turning a provider on or off changes native setup, so it takes effect in the next
build you create in Studio, not through local sync. Apple sign-in appears on iOS only.

## Rules of the road

- **Get data through the SDK.** Use the hooks from `@blocklienterprise/runtime`
  and helpers from `@blocklienterprise/core`. Do not call `fetch` or build API
  URLs in your screens.
- **Do not hardcode identity.** No site URLs, app IDs, bundle identifiers or
  project IDs in the code. Studio injects them. Your own APIs' addresses are the one
  exception, declared once in `src/custom-development/services.ts`.
- **Leave the build setup to Studio.** Do not add `eas.json`, `expo-dev-client`,
  `expo-updates` or an `.npmrc`. Studio adds what each build needs.
- **Never commit secrets.** The `.gitignore` already excludes credential files; keep it
  that way, and keep your MCP Connection URL and token out of the repository.

## Installing dependencies locally

The Blockli SDK packages are private, so `npm install` on your own machine will
not be able to download them. You do not need a local install to develop: the
preview runs in Studio's cloud and local sync sends your files to it.
