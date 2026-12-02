import test from "node:test";
import assert from "node:assert/strict";
import { createClient } from "@supabase/supabase-js";
import { AUTH_OPTIONS } from "../js/services/auth.js";

// Isolated SDK contract tests: synthetic fixtures, no network or real accounts.
test("SDK restores a persisted session and clears it on sign out", async () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  const requests = [];
  const fixtureUser = {
    id: "00000000-0000-4000-8000-000000000001",
    aud: "authenticated",
    email: "fixture@example.invalid",
    user_metadata: {},
    app_metadata: {},
  };
  const fetch = async (url) => {
    requests.push(String(url));
    if (String(url).includes("/token"))
      return Response.json({
        access_token: "fixture-access-token",
        refresh_token: "fixture-refresh-token",
        token_type: "bearer",
        expires_in: 3600,
        user: fixtureUser,
      });
    if (String(url).includes("/logout"))
      return new Response(null, { status: 204 });
    throw new Error("Unexpected network request: " + url);
  };
  const options = {
    auth: {
      ...AUTH_OPTIONS,
      storage,
      storageKey: "utsutsu-test-session",
      autoRefreshToken: false,
    },
    global: { fetch },
  };
  const first = createClient(
    "https://fixture.supabase.co",
    "fixture-public-key",
    options,
  );
  const login = await first.auth.signInWithPassword({
    email: "fixture@example.invalid",
    password: "fixture-only",
  });
  assert.equal(login.error, null);
  assert.equal(login.data.session.user.id, fixtureUser.id);
  assert.ok(values.get("utsutsu-test-session"));
  const restored = createClient(
    "https://fixture.supabase.co",
    "fixture-public-key",
    options,
  );
  const state = await restored.auth.getSession();
  assert.equal(state.data.session.user.id, fixtureUser.id);
  assert.equal(
    requests.filter((url) => url.includes("/token")).length,
    1,
    "restoration must not request another login",
  );
  const events = [];
  const { data } = restored.auth.onAuthStateChange((event) =>
    events.push(event),
  );
  await restored.auth.signOut({ scope: "local" });
  assert.equal((await restored.auth.getSession()).data.session, null);
  assert.equal(values.has("utsutsu-test-session"), false);
  assert.ok(events.includes("SIGNED_OUT"));
  data.subscription.unsubscribe();
  first.auth.stopAutoRefresh();
  restored.auth.stopAutoRefresh();
});

test("SDK rejects invalid credentials without persisting a session", async () => {
  const values = new Map();
  const client = createClient(
    "https://fixture.supabase.co",
    "fixture-public-key",
    {
      auth: {
        ...AUTH_OPTIONS,
        autoRefreshToken: false,
        storageKey: "utsutsu-test-rejection",
        storage: {
          getItem: (key) => values.get(key) ?? null,
          setItem: (key, value) => values.set(key, value),
          removeItem: (key) => values.delete(key),
        },
      },
      global: {
        fetch: async () =>
          Response.json(
            { code: "invalid_credentials", msg: "Invalid login credentials" },
            {
              status: 400,
              headers: { "x-supabase-api-version": "2024-01-01" },
            },
          ),
      },
    },
  );
  const result = await client.auth.signInWithPassword({
    email: "fixture@example.invalid",
    password: "invalid",
  });
  assert.equal(result.error.code, "invalid_credentials");
  assert.equal((await client.auth.getSession()).data.session, null);
  assert.equal(values.size, 0);
  client.auth.stopAutoRefresh();
});
