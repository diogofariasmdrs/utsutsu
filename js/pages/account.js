import { requireSession, sessionState, authService } from "../store/session.js";
import { supabase } from "../services/supabase.js";
import { authErrorMessage } from "../services/auth.js";
import { money } from "../data/products.js";
import { escapeHTML as e } from "../utils/html.js";
export async function init({ page }) {
  if (!(await requireSession())) return;
  const user = sessionState.user,
    status = document.querySelector("#account-status");
  document.querySelector("#account-email").textContent = user.email;
  document.querySelector("#account-private").hidden = false;
  const profile = document.querySelector("#profile-form");
  if (profile) {
    profile.elements.name.value =
      user.user_metadata?.display_name || user.user_metadata?.full_name || "";
    profile.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = profile.elements.name.value.trim();
      if (name.length < 2) {
        status.textContent = "Informe seu nome com pelo menos 2 caracteres.";
        return;
      }
      const button = profile.querySelector("button");
      button.disabled = true;
      try {
        await authService.updateName(name);
        status.textContent = "Perfil atualizado.";
      } catch (error) {
        status.textContent = authErrorMessage(error);
      } finally {
        button.disabled = false;
      }
    });
  }
  document.querySelector("#logout").addEventListener("click", async (event) => {
    event.target.disabled = true;
    try {
      await authService.logout();
      location.replace("/login.html");
    } catch (error) {
      status.textContent = authErrorMessage(error);
      event.target.disabled = false;
    }
  });
  window.addEventListener("auth:change", () => {
    if (!sessionState.user)
      location.replace(
        "/login.html?next=" + encodeURIComponent(location.pathname),
      );
  });
  if (page === "orders") {
    const root = document.querySelector("#orders-list");
    root.textContent = "Consultando seus pedidos…";
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("id,status,total_cents,created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      root.innerHTML = data?.length
        ? data
            .map(
              (order) =>
                `<article class="order-row"><p>Pedido ${e(order.id)}</p><span>${e(new Date(order.created_at).toLocaleDateString("pt-BR"))} · ${e(order.status)} · ${money(order.total_cents)}</span></article>`,
            )
            .join("")
        : "<p>Nenhum pedido registrado.</p>";
    } catch {
      root.textContent =
        "Não foi possível consultar seus pedidos. Tente novamente mais tarde.";
    }
  }
}
