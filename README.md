# Blockli App Starter

A minimal TypeScript starting point for building your own mobile app on Blockli.
It gives you a working shell — sign-in, tabs, a list, a detail screen and an
account screen — and a folder for your own code. Everything else is yours to build.

This project is built, previewed and released through **Blockli Studio**. It is
not designed to run on its own: Studio supplies the app's identity, its
configuration, and access to the Blockli SDK.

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
   "Connect Your Coding Agent" and run the two `export` lines Studio gives you in
   the terminal where you start your agent. See [Working with a coding agent](#working-with-a-coding-agent).

From then on, saving a file on your machine updates the app on your device within
a second or two.

## Working with a coding agent

Blockli Studio hosts an MCP server that teaches coding agents how to build on the
Blockli SDK: which hooks to use, what fields each item has, ready-made snippets,
and checks that catch mistakes before you ship. It can also read the runtime logs
from your live preview, so the agent can see what happened on your device.

This repository already contains the connection settings for Claude Code
(`.mcp.json`) and Cursor (`.cursor/mcp.json`). They read two environment variables,
so no secret is ever stored in the repository:

```bash
export BLOCKLI_MCP_URL=...     # shown in Studio
export BLOCKLI_MCP_TOKEN=...   # shown once, when you generate the token
```

Each token only reaches the app it was generated for. You can revoke it from the
same Studio page at any time.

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
App.tsx                     Starts the app: loads config, restores sign-in, shows login or tabs
assets/                     Placeholder icon and splash images. Studio replaces them with your branding
app.json, app.config.js     App settings. Identity values are left empty for Studio to fill in
src/
  config.ts                 The config URL Studio provides, and storage key names
  session.tsx               Shares the sign-in session with every screen
  theme.ts                  Colours, spacing and type sizes
  navigation/               The tab bar and screen stack
  screens/                  Login, Home (list), PostDetail, Account
  components/               Shared UI pieces
  lib/                      Small helpers
  custom-development/       Your code goes here
```

## Where to put your code

Start in `src/custom-development`. `ExampleScreen.tsx` is wired up as the
"Custom" tab; replace it, or add screens beside it and register them in
`src/navigation/RootNavigator.tsx`.

The other screens are examples of the two patterns you will use most:

- **A list:** `src/screens/HomeScreen.tsx` uses `useCollection("posts")`.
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
  project IDs in the code. Studio injects them.
- **Leave the build setup to Studio.** Do not add `eas.json`, `expo-dev-client`,
  `expo-updates` or an `.npmrc`. Studio adds what each build needs.
- **Never commit secrets.** The `.gitignore` already excludes credential files; keep it
  that way, and keep your MCP token in an environment variable, not in a file.

## Installing dependencies locally

The Blockli SDK packages are private, so `npm install` on your own machine will
not be able to download them. You do not need a local install to develop: the
preview runs in Studio's cloud and local sync sends your files to it.
