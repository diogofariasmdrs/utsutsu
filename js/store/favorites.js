const key = "utsutsu.favorites";
function read() {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value)
      ? value.filter((x) => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}
let values = read();
export const getFavorites = () => [...values];
export function toggleFavorite(id) {
  values = values.includes(id)
    ? values.filter((x) => x !== id)
    : [...values, id];
  try {
    localStorage.setItem(key, JSON.stringify(values));
  } catch {}
  window.dispatchEvent(new Event("favorites:change"));
}
window.addEventListener("storage", (event) => {
  if (event.key === key || event.key === null) {
    values = read();
    window.dispatchEvent(new Event("favorites:change"));
  }
});
