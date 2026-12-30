# Instructions for AI coding agents

This is a customer app built on the Blockli SDK. It is built, previewed and
released only through Blockli Studio. Follow these rules for every change.

## Use the Blockli MCP tools first

The Blockli Studio MCP server (it may appear as `blockli-studio` or `Blockli Studio`,
depending on how the user named it) is the source of truth for how to build on the
Blockli SDK. Do not guess hook names, item fields or patterns from memory or from
`node_modules`; ask the tools.

- **Before building a feature** (purchases, access control, push, deep links,
  podcasts, messaging, settings, courses, sign-up and more): call
  `list_feature_playbooks`, then `get_feature_playbook` for it, and follow its steps.
  It names the hooks to use, the native packages to install and the mistakes to avoid.
- **Before using any SDK hook, helper, component or constant:** call
  `inspect_sdk_symbol` with its name to get the exact arguments and result fields.
  Use `list_sdk_symbols` to find one. The SDK's source is not available in this
  repository, so never guess a signature.
- **Before writing a list or detail screen:** call `get_theme_build_workflow` for the
  ordered steps, then the tools it points to (for example `list_collections`,
  `get_collection_hook_signature`, `inspect_type_fields`, `get_detail_hook_signature`).
- **For this app's own content types:** `list_sources`, then `get_source_schema`.
- **Before calling a change done:** run the matching `validate_*` tool on the code
  you wrote (`validate_theme_mapping`, `validate_detail_mapping`,
  `validate_app_flow_mapping`, and the auth ones for login or logout work).
- **After the change syncs to the device:** `get_active_preview`, then
  `get_preview_logs` or `search_preview_logs` to confirm it runs without errors.
- **Before the user ships:** `classify_change_type` with the changed files, and
  tell them whether it needs a new build.

If the Blockli Studio tools are not available, stop and tell the user to connect
them: in Blockli Studio, open the app's Development page, generate a token under
"Connect Your Coding Agent", copy the Connection URL, and add it as an MCP server
in this agent's settings. Do not write SDK code without them. Never write the
Connection URL or token into a file in this repository.

## Boundaries

- **UI only.** This app owns screens, components, navigation and styling.
- **All data comes from the SDK.** Import hooks from `@blocklienterprise/runtime`
  and helpers and types from `@blocklienterprise/core`. Never add `fetch`, axios,
  full endpoint URLs or request code to this app. The customer's own APIs are the
  only addresses in the code, declared once in `src/custom-development/services.ts`
  (see App modes below). If the SDK has no hook for what is
  needed, stop and say so instead of working around it.
- **Custom endpoints on the site** (REST routes a plugin adds to the member's
  WordPress site) are reached with `useSiteQuery(path)` to read and
  `useSiteMutation(path, method)` to write. The path is relative to the site's REST
  root (for example `"myplugin/v1/me/today"`); the SDK adds the site address, the
  member's sign-in and the cache, and refuses full addresses and `..`. Define one
  small hook per endpoint in `src/custom-development` that names the path and the
  payload type, and call that hook from screens. Read the `custom-endpoints`
  playbook first. The site's route, not the app, decides who may see or change what.
- **Import from the package root only.** No deep imports such as
  `@blocklienterprise/runtime/src/...` or `.../dist/...`.
- **No hardcoded identity.** Never write a site URL, tenant or app ID, bundle
  identifier, EAS project ID or local address into the code or config. Studio
  injects them (see `app.config.js` and `src/config.ts`).
- **No secrets.** Never create or commit `.env` files, credential files, keys or tokens.

## App modes

The app's mode is set in Studio (Setup › App mode), never in code. The same code
runs in every mode by reading what Studio builds into the app (`src/config.ts`):

- **WordPress:** settings from the site (`CONFIG_URL`), WordPress sign-in.
- **Hybrid:** built-in settings (`BUILT_IN_SETTINGS`), Clerk sign-in, and a
  WordPress site for community features. The SDK signs the member in to the site
  too; never call the site's sign-in or exchange routes yourself.
- **Standalone:** built-in settings, Clerk sign-in, no WordPress site.

Rules that follow from this:

- **WordPress hooks only work with a site.** With none, `useCollection`, `useDetail`,
  `useSiteQuery` and `useSiteMutation` return `unavailable` and send nothing: show a
  placeholder (as `HomeScreen.tsx` does), never hide the section or show an error.
  `useWordPressSite()` says whether a site is connected.
- **The customer's own APIs** are declared once with `defineService({ baseUrl, auth })`
  in `src/custom-development/services.ts`, and read and written only with
  `useServiceQuery` / `useServiceMutation` (see `ExampleScreen.tsx`). `auth: "member"`
  sends the signed-in member's Clerk token; the customer's server checks it. Without a Clerk
  sign-in (always so in WordPress mode) such a service is never called and the
  hooks report `unavailable` with reason `"not-signed-in"`: show a sign-in note,
  or use `auth: "none"` for data anyone may see. No other
  addresses go in the code, and no `fetch`.
- **Sign-in with Clerk** is wired in `App.tsx` (`useClerkExternalAuth` passed to
  `useBlockliSession`) and switches on when Studio supplies
  `EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY`. Sign out only with `useSession().logout()`,
  which signs out of Clerk too. Only the publishable key may appear in the app;
  never add Clerk's secret key, or any secret, to this repository.
- **Push notifications** are registered by the SDK: `usePushRegistration()` in
  `App.tsx` keeps the phone registered while a member is signed in, with the
  site or with Studio depending on the mode. Call the SDK's `useForgetPhone()`
  before signing out, as `AccountScreen.tsx` does. Don't write your own copy of
  either; `src/notificationDisplay.ts` only sets how pushes look in the app.

## Files Studio owns

Do not add or edit these; Studio generates them for each build:

- `eas.json`, `.npmrc`, `ios/`, `android/`
- the `expo-dev-client`, `expo-updates` and `expo-localization` dependencies

## Changes that force a new development build

Edits to `package.json`, lockfiles, `app.json`, `app.config.js`, or anything under
`plugins/` or `targets/` cannot be delivered by local sync. Before making one:

1. Tell the user it requires a new development build in Studio.
2. Keep it in its own commit, separate from screen changes.

Prefer solving the task in TypeScript with what is already installed.

## Patterns to follow

- **Lists:** `useCollection(type)` — see `src/screens/HomeScreen.tsx`. Handle
  `loading`, `error`, empty, `refresh` and `loadMore`.
- **Detail views:** `useDetail(type, item)` seeded with the list item — see
  `src/screens/PostDetailScreen.tsx`.
- **Signed-in user and config:** `useBlockli()`.
- **Sign-in and sign-out:** `useSession()` from `src/session.tsx`. Do not
  implement authentication yourself. Apps that use Clerk show
  `src/screens/ClerkSignInScreen.tsx` (Clerk's own sign-in page) instead of the
  WordPress `LoginScreen.tsx`.
- **Apple and Google sign-in:** render `session.socialProviders` and call
  `session.socialLogin(provider)`, as `src/screens/LoginScreen.tsx` does. Never
  collect provider tokens, read provider settings or call a sign-in endpoint
  directly, and do not hardcode client IDs or URL schemes; `app.config.js` takes
  them from Studio's build flags.
- **Styling:** use the tokens in `src/theme.ts`; do not scatter raw colours or sizes.
- **Text the app itself shows** (button labels, empty states, errors): read it
  with `useTranslation()` from the SDK instead of typing it into the screen, so
  the site owner can translate it. `App.tsx` already wraps the app in
  `LocaleProvider`, which is what makes those lookups return text; do not remove
  it. Find the available strings with the `list_chrome_strings` MCP tool.
- **Text from WordPress** can be HTML or `{ rendered }` objects; use `textField`
  from `src/lib/text.ts`.
- **The tab bar has two modes**, chosen by `TAB_BAR` in
  `src/navigation/RootNavigator.tsx`:
  - `"fixed"` (the default): the tabs declared in `src/navigation/FixedTabs.tsx`.
    Every member sees the same tabs.
  - `"site-menu"`: the tab bar and More menu the site owner set up in WordPress,
    which can differ per member. It is already built in
    `src/navigation/SiteMenuTabs.tsx`. To use it, set `TAB_BAR` to `"site-menu"`
    and nothing else; do not rebuild it.
- **When the user asks about navigation, tabs or menus**, tell them both modes
  exist and ask which they want before changing anything. If they want their
  WordPress menu to drive the app, or want different members to see different
  tabs, suggest `"site-menu"`.
- **In `"site-menu"` mode**, each menu item has a module (activity, groups,
  courses and so on). `MODULE_SCREENS` in `src/navigation/moduleScreens.tsx`
  maps a module to its screen. An item with no screen stays in the menu and shows
  a "not built yet" note in development and a translated "isn't available yet"
  message in a released app; a screen that throws shows the same instead of
  crashing the app. Read the `navigation` playbook before changing how that mode works.
- **New screens** go in `src/custom-development`. In `"fixed"` mode add them as
  a tab in `FixedTabs.tsx`. In `"site-menu"` mode add them to `MODULE_SCREENS`
  under the item's module. A screen that only opens from another screen is
  added to the stack in `RootNavigator.tsx`.

## Working method

- TypeScript, strict mode. Do not use `any` to silence errors.
- The SDK packages are private, so a local install may not work. When it does
  not, do not rely on running the app or `npm install`; changes are verified
  through the Studio live preview with local sync.
