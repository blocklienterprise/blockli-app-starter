# Instructions for AI coding agents

This is a customer app built on the Blockli SDK. It is built, previewed and
released only through Blockli Studio. Follow these rules for every change.

## Boundaries

- **UI only.** This app owns screens, components, navigation and styling.
- **All data comes from the SDK.** Import hooks from `@blocklienterprise/runtime`
  and helpers and types from `@blocklienterprise/core`. Never add `fetch`, axios,
  endpoint URLs or request code to this app. If the SDK has no hook for what is
  needed, stop and say so instead of working around it.
- **Import from the package root only.** No deep imports such as
  `@blocklienterprise/runtime/src/...` or `.../dist/...`.
- **No hardcoded identity.** Never write a site URL, tenant or app ID, bundle
  identifier, EAS project ID or local address into the code or config. Studio
  injects them (see `app.config.js` and `src/config.ts`).
- **No secrets.** Never create or commit `.env` files, credential files, keys or tokens.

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
  implement authentication yourself.
- **Styling:** use the tokens in `src/theme.ts`; do not scatter raw colours or sizes.
- **Text from WordPress** can be HTML or `{ rendered }` objects; use `textField`
  from `src/lib/text.ts`.
- **New screens** go in `src/custom-development` and are registered in
  `src/navigation/RootNavigator.tsx`.

## Working method

- TypeScript, strict mode. Do not use `any` to silence errors.
- Dependencies cannot be installed locally (the SDK packages are private), so do
  not rely on running the app or `npm install`. Changes are verified through the
  Studio live preview with local sync.
- Do not commit or push unless the user asks.
