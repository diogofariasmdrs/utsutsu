export function legacyDestination(pathname, search = "", hash = "") {
  const path = pathname.replace(/\/$/, "") || "/";
  const map = {
    "/shop": "shop",
    "/collections": "collections",
    "/about": "about",
    "/contact": "contact",
    "/bag": "bag",
    "/checkout": "checkout",
    "/favorites": "favorites",
    "/login": "login",
    "/register": "register",
    "/recover": "recover",
    "/reset-password": "reset-password",
    "/auth/callback": "auth-callback",
    "/account": "account",
    "/account/orders": "orders",
    "/account/login": "login",
    "/account/register": "register",
    "/account/recover": "recover",
    "/account/reset": "reset-password",
    "/admin": "admin",
  };
  if (map[path]) return "/" + map[path] + ".html" + search + hash;
  const match = path.match(/^\/(product|shop)\/([^/]+)$/);
  if (match) {
    const params = new URLSearchParams(search);
    try {
      params.set("slug", decodeURIComponent(match[2]));
    } catch {
      return "/shop.html";
    }
    return "/product.html?" + params + hash;
  }
  if (path.startsWith("/collections/"))
    return "/collections.html" + search + hash;
  return null;
}
export function redirectLegacy() {
  const target = legacyDestination(
    location.pathname,
    location.search,
    location.hash,
  );
  if (target) {
    location.replace(target);
    return true;
  }
  return false;
}
