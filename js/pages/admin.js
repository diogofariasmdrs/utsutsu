import { requireSession, sessionState } from "../store/session.js";
import { supabase } from "../services/supabase.js";
import { loadCatalog } from "../store/catalog.js";
import { escapeHTML as e } from "../utils/html.js";
export async function init() {
  if (!(await requireSession())) return;
  const root = document.querySelector("#admin-content"),
    status = document.querySelector("#admin-status");
  const { data, error } = await supabase.rpc("is_admin");
  if (error || data !== true) {
    status.textContent =
      "Área restrita. Entre com uma conta administrativa autorizada.";
    return;
  }
  root.hidden = false;
  let table = "products",
    rows = [];
  const list = root.querySelector("#admin-list"),
    form = root.querySelector("#admin-form");
  async function load() {
    status.textContent = "Carregando registros…";
    try {
      const { data, error } = await supabase.from(table).select("*");
      if (error) throw error;
      rows = data || [];
      list.innerHTML = rows
        .map(
          (row, index) =>
            `<article class="admin-row"><span>${e(row.name || row.sku || row.id)}</span><button data-edit="${index}">${table === "orders" ? "Ver detalhes" : "Editar"}</button>${table === "orders" ? "" : `<button data-delete="${index}">Excluir</button>`}</article>`,
        )
        .join("");
      status.textContent = "";
    } catch {
      status.textContent =
        "Não foi possível consultar os registros. Confira suas permissões.";
    }
  }
  function edit(row) {
    form.hidden = false;
    form.elements.json.value = JSON.stringify(row, null, 2);
    form.elements.json.readOnly = table === "orders";
    form.querySelector("[data-admin-writes]").hidden = table === "orders";
  }
  root.querySelectorAll("[data-table]").forEach((button) =>
    button.addEventListener("click", () => {
      table = button.dataset.table;
      root
        .querySelectorAll("[data-table]")
        .forEach((b) => b.setAttribute("aria-pressed", b === button));
      form.hidden = true;
      root.querySelector("#admin-new").hidden = table === "orders";
      load();
    }),
  );
  root.querySelector("#admin-new").addEventListener("click", () => edit({}));
  root
    .querySelector("#admin-close")
    .addEventListener("click", () => (form.hidden = true));
  list.addEventListener("click", async (event) => {
    const editButton = event.target.closest("[data-edit]"),
      remove = event.target.closest("[data-delete]");
    if (editButton) edit(rows[Number(editButton.dataset.edit)]);
    if (
      remove &&
      table !== "orders" &&
      confirm("Excluir este registro? Esta operação não pode ser desfeita.")
    ) {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq("id", rows[Number(remove.dataset.delete)].id);
      if (error) status.textContent = "Não foi possível excluir o registro.";
      else {
        await load();
        await loadCatalog(true);
      }
    }
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (table === "orders") return;
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      const record = JSON.parse(form.elements.json.value);
      if (!record || Array.isArray(record) || typeof record !== "object")
        throw new Error("Objeto JSON inválido.");
      const { error } = await supabase.from(table).upsert(record);
      if (error) throw error;
      form.hidden = true;
      await load();
      await loadCatalog(true);
      status.textContent = "Registro salvo.";
    } catch (error) {
      status.textContent =
        error instanceof SyntaxError
          ? "Confira a sintaxe do JSON."
          : "Não foi possível salvar. Confira os campos e permissões.";
    } finally {
      button.disabled = false;
    }
  });
  form.elements.image.addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const path =
      crypto.randomUUID() + "-" + file.name.replace(/[^a-zA-Z0-9.-]/g, "");
    const { error } = await supabase.storage.from("catalog").upload(path, file);
    status.textContent = error
      ? "Não foi possível enviar a imagem."
      : "Imagem enviada: " +
        supabase.storage.from("catalog").getPublicUrl(path).data.publicUrl;
  });
  window.addEventListener("auth:change", () => {
    if (!sessionState.user) {
      root.hidden = true;
      location.replace("/login.html?next=%2Fadmin.html");
    }
  });
  await load();
}
