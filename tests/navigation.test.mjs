import test from "node:test";
import assert from "node:assert/strict";
import { legacyDestination } from "../js/components/navigation.js";
import { safeReturnTo } from "../js/services/auth.js";

test("legacy product links preserve variant parameters and measure anchors", () => {
  assert.equal(
    legacyDestination("/product/reality-tee", "?color=moon", "#medidas"),
    "/product.html?color=moon&slug=reality-tee#medidas",
  );
  assert.equal(legacyDestination("/account/orders"), "/orders.html");
  assert.equal(
    legacyDestination("/auth/callback", "?code=test-code&next=%2Fbag"),
    "/auth-callback.html?code=test-code&next=%2Fbag",
  );
  assert.equal(legacyDestination("/shop.html", "?category=Moletons"), null);
  assert.equal(legacyDestination("/product/%E0%A4%A"), "/shop.html");
});

test("HTML authentication routes cannot be used as post-login redirect loops", () => {
  for (const path of [
    "/login.html",
    "/register.html?next=/",
    "/auth-callback.html",
    "/reset-password.html",
    "/recover.html",
    "/a/../login.html",
  ])
    assert.equal(safeReturnTo(path), "/");
  assert.equal(safeReturnTo("/account.html"), "/account.html");
  assert.equal(
    safeReturnTo("/product.html?slug=reality-tee#medidas"),
    "/product.html?slug=reality-tee#medidas",
  );
});
