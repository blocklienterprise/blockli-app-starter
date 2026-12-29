// Run with: npm test (plain Node, no extra packages).
import assert from "node:assert/strict";
import test from "node:test";

import { createTokenChangeFilter } from "./pushTokenChange.ts";

// Mirrors the listener in notifications: register again only when the filter says so.
function listener() {
  const changed = createTokenChangeFilter();
  let registrations = 0;
  return {
    event: (data) => {
      if (changed(data)) registrations += 1;
    },
    count: () => registrations,
  };
}

test("the first token event, the answer to the app's own request, starts no registration", () => {
  const l = listener();
  l.event("token-a");
  assert.equal(l.count(), 0);
});

test("the same token repeated (each registration's own request) starts no registration", () => {
  const l = listener();
  for (let i = 0; i < 50; i += 1) l.event("token-a");
  assert.equal(l.count(), 0);
});

test("a different token starts exactly one registration, and repeats of it start none", () => {
  const l = listener();
  l.event("token-a");
  l.event("token-a");
  l.event("token-b");
  assert.equal(l.count(), 1);
  l.event("token-b");
  l.event("token-b");
  assert.equal(l.count(), 1);
});

test("Android-style object tokens are compared by value", () => {
  const l = listener();
  l.event({ token: "x" });
  l.event({ token: "x" });
  assert.equal(l.count(), 0);
  l.event({ token: "y" });
  assert.equal(l.count(), 1);
});
