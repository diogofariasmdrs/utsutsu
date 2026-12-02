import assert from "node:assert/strict";
import test from "node:test";
import {
  safeReturnTo,
  validateAuth,
  authErrorMessage,
  createAuthService,
} from "../js/services/auth.js";

test("return destinations stay on this site and avoid authentication loops", () => {
  for (const path of [
    null,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/login",
    "/auth/callback",
    "/account/login",
    "/register?next=/bag",
    "/a/../login",
  ])
    assert.equal(safeReturnTo(path), "/");
  assert.equal(
    safeReturnTo("/product/reality-tee?color=bone#medidas"),
    "/product/reality-tee?color=bone#medidas",
  );
  assert.equal(safeReturnTo("/account/orders"), "/account/orders");
});
test("register validates name, email, password and confirmation", () => {
  const values = {
    name: " ",
    email: "invalid",
    password: "short",
    confirmPassword: "different",
  };
  assert.deepEqual(Object.keys(validateAuth("register", values)), [
    "name",
    "email",
    "password",
    "confirmPassword",
  ]);
  assert.deepEqual(
    validateAuth("register", {
      name: " Test ",
      email: " test@example.com ",
      password: "long-test-password",
      confirmPassword: "long-test-password",
    }),
    {},
  );
});
test("login accepts existing passwords without new-password length restrictions", () => {
  assert.deepEqual(
    validateAuth("login", { email: "test@example.com", password: "legacy" }),
    {},
  );
  assert.ok(
    validateAuth("login", { email: "test@example.com", password: "" }).password,
  );
});
test("reset requires matching passwords, recovery only needs email", () => {
  assert.ok(
    validateAuth("reset", {
      password: "long-test-password",
      confirmPassword: "no",
    }).confirmPassword,
  );
  assert.deepEqual(validateAuth("recover", { email: "test@example.com" }), {});
});
test("an unconfigured client cannot report successful authentication", () => {
  const service = createAuthService(null, "https://shop.example");
  assert.throws(
    () => service.login({ email: "test@example.com", password: "test" }),
    { code: "unavailable" },
  );
  assert.throws(() => service.google("/bag"), { code: "unavailable" });
});
test("Google and email confirmation use the real SDK with safe callback targets", async () => {
  const calls = [];
  const client = {
    auth: {
      signInWithOAuth: async (arg) => {
        calls.push(arg);
        return { data: { url: "https://provider.example" }, error: null };
      },
      signUp: async (arg) => {
        calls.push(arg);
        return { data: { session: null }, error: null };
      },
    },
  };
  const service = createAuthService(client, "https://shop.example");
  await service.google("/account/orders");
  assert.equal(calls[0].provider, "google");
  assert.equal(
    calls[0].options.redirectTo,
    "https://shop.example/auth-callback.html?next=%2Faccount%2Forders",
  );
  const data = await service.register(
    { name: " Test ", email: " test@example.com ", password: "test-password" },
    "//evil.example",
  );
  assert.equal(data.session, null);
  assert.equal(calls[1].email, "test@example.com");
  assert.equal(calls[1].options.data.display_name, "Test");
  assert.equal(
    calls[1].options.emailRedirectTo,
    "https://shop.example/auth-callback.html?next=%2F",
  );
});
test("provider errors propagate and are translated without exposing raw internals", async () => {
  const failure = {
    code: "invalid_credentials",
    message: "sensitive internal detail",
  };
  const service = createAuthService(
    {
      auth: {
        signInWithPassword: async () => ({ data: null, error: failure }),
      },
    },
    "https://shop.example",
  );
  await assert.rejects(
    service.login({ email: "test@example.com", password: "bad" }),
    (e) => e === failure,
  );
  assert.equal(authErrorMessage(failure), "E-mail ou senha incorretos.");
  assert.ok(
    !authErrorMessage({ message: "private detail" }).includes("private detail"),
  );
});
test("recovery, update and logout call the intended SDK operations", async () => {
  const calls = [];
  const service = createAuthService(
    {
      auth: {
        resetPasswordForEmail: async (...args) => {
          calls.push(["recover", ...args]);
          return { data: {}, error: null };
        },
        updateUser: async (arg) => {
          calls.push(["update", arg]);
          return { data: {}, error: null };
        },
        signOut: async (arg) => {
          calls.push(["logout", arg]);
          return { error: null };
        },
      },
    },
    "https://shop.example",
  );
  await service.recover(" test@example.com ");
  await service.reset("new-test-password");
  await service.logout();
  assert.deepEqual(calls[0], [
    "recover",
    "test@example.com",
    { redirectTo: "https://shop.example/reset-password.html" },
  ]);
  assert.deepEqual(calls[1], ["update", { password: "new-test-password" }]);
  assert.deepEqual(calls[2], ["logout", { scope: "local" }]);
});
