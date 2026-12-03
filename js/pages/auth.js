import { sessionState, authService } from "../store/session.js";
import {
  AUTH_UNAVAILABLE,
  authErrorMessage,
  safeReturnTo,
  validateAuth,
} from "../services/auth.js";
export async function init({ sessionReady, page }) {
  const mode = page === "reset-password" ? "reset" : page;
  const params = new URLSearchParams(location.search),
    next = safeReturnTo(params.get("next") || "/account.html");
  const status = document.querySelector("#auth-status"),
    form = document.querySelector("#auth-form"),
    google = document.querySelector("#google-auth");
  document.querySelectorAll("[data-auth-link]").forEach((link) => {
    const url = new URL(link.href);
    url.searchParams.set("next", next);
    link.href = url.pathname + url.search;
  });
  status.textContent = "Restaurando seu acesso…";
  await sessionReady;
  const providerError =
    params.get("error") ||
    new URLSearchParams(location.hash.slice(1)).get("error");
  if (page === "auth-callback") {
    if (sessionState.recovering) {
      location.replace("/reset-password.html");
      return;
    }
    if (sessionState.session && !providerError && !sessionState.error) {
      location.replace(next);
      return;
    }
    status.textContent = !sessionState.configured
      ? AUTH_UNAVAILABLE
      : sessionState.error || authErrorMessage({ code: providerError });
    document.querySelector("#callback-back").hidden = false;
    return;
  }
  if (sessionState.recovering && mode !== "reset") {
    location.replace("/reset-password.html");
    return;
  }
  if (sessionState.session && ["login", "register"].includes(mode)) {
    location.replace(next);
    return;
  }
  // Sem Supabase configurado a tela continua completa e utilizável; só ao enviar
  // aparece uma mensagem curta (nada é simulado como sucesso).
  const unavailable = !sessionState.configured,
    invalidReset = mode === "reset" && !sessionState.session && !unavailable;
  const blocked = invalidReset;
  const offlineMessage = {
    login: "Não conseguimos entrar agora. Tente novamente em alguns minutos.",
    register: "Não conseguimos criar sua conta agora. Tente novamente em alguns minutos.",
    recover: "Não conseguimos enviar o link agora. Tente novamente em alguns minutos.",
    reset: "Não conseguimos atualizar a senha agora. Tente novamente em alguns minutos.",
  }[mode];
  const waitOffline = () => new Promise((resolve) => setTimeout(resolve, 700));
  status.textContent = invalidReset
    ? sessionState.error ||
      "Este link não é válido ou expirou. Solicite outro e-mail de recuperação."
    : "";
  let busy = false,
    complete = false;
  function lock() {
    form.querySelector("fieldset").disabled = blocked || busy || complete;
    if (google) google.disabled = blocked || busy || complete;
    form.setAttribute("aria-busy", busy);
  }
  lock();
  form.querySelectorAll("[data-show-password]").forEach((button) =>
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.showPassword),
        visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.textContent = visible ? "Ocultar" : "Mostrar";
      button.setAttribute("aria-pressed", visible);
      button.setAttribute(
        "aria-label",
        (visible ? "Ocultar " : "Mostrar ") +
          (input.name === "confirmPassword" ? "confirmação de senha" : "senha"),
      );
    }),
  );
  form.addEventListener("input", (event) => {
    const error = document.getElementById(event.target.name + "-error");
    if (error) error.textContent = "";
    event.target.removeAttribute("aria-invalid");
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (blocked || busy || complete) return;
    const values = Object.fromEntries(new FormData(form)),
      errors = validateAuth(mode, values);
    form
      .querySelectorAll(".field-error")
      .forEach((el) => (el.textContent = ""));
    form
      .querySelectorAll("input")
      .forEach((el) => el.removeAttribute("aria-invalid"));
    for (const [key, message] of Object.entries(errors)) {
      document.getElementById(key + "-error").textContent = message;
      form.elements[key].setAttribute("aria-invalid", "true");
    }
    if (Object.keys(errors).length) {
      form.elements[Object.keys(errors)[0]].focus();
      return;
    }
    busy = true;
    lock();
    status.textContent = "";
    if (unavailable) {
      await waitOffline();
      status.textContent = offlineMessage;
      busy = false;
      lock();
      return;
    }
    try {
      if (mode === "login") {
        await authService.login(values);
        location.replace(next);
        return;
      }
      if (mode === "register") {
        const data = await authService.register(values, next);
        if (data.session) {
          location.replace(next);
          return;
        }
        status.textContent =
          "Confira seu e-mail para confirmar o cadastro. Se já tiver uma conta, entre ou recupere sua senha.";
      }
      if (mode === "recover") {
        await authService.recover(values.email);
        status.textContent =
          "Se houver uma conta com este e-mail, você receberá um link de recuperação. Confira também a pasta de spam.";
      }
      if (mode === "reset") {
        await authService.reset(values.password);
        sessionState.recovering = false;
        status.textContent = "Senha atualizada. Seu acesso está pronto.";
        document.querySelector("#reset-complete").hidden = false;
      }
      complete = true;
      form.hidden = true;
      if (google) google.hidden = true;
      form
        .querySelectorAll(
          'input[type="password"],input[name="password"],input[name="confirmPassword"]',
        )
        .forEach((input) => (input.value = ""));
    } catch (error) {
      status.textContent = authErrorMessage(error);
    } finally {
      busy = false;
      lock();
    }
  });
  google?.addEventListener("click", async () => {
    if (blocked || busy) return;
    busy = true;
    lock();
    status.textContent = "";
    if (unavailable) {
      await waitOffline();
      status.textContent = "Não conseguimos abrir o Google agora. Tente novamente em alguns minutos.";
      busy = false;
      lock();
      return;
    }
    try {
      await authService.google(next);
    } catch (error) {
      status.textContent = authErrorMessage(error);
      busy = false;
      lock();
    }
  });
}
