// Supabase operations, validation and safe redirects; no UI dependencies.
export const AUTH_OPTIONS = {
  persistSession: true,
  autoRefreshToken: true,
  detectSessionInUrl: true,
  flowType: "pkce",
};
export const AUTH_UNAVAILABLE =
  "O acesso à conta está temporariamente indisponível. Tente novamente mais tarde.";

export function safeReturnTo(value) {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    /[\\\s]/.test(value)
  )
    return "/";
  try {
    const url = new URL(value, "https://utsutsu.invalid");
    if (
      url.origin !== "https://utsutsu.invalid" ||
      /^\/(login|register|recover|reset-password|auth|auth-callback)(\/|\.html|$)/.test(
        url.pathname,
      ) ||
      /^\/account\/(login|register|recover|reset)/.test(url.pathname)
    )
      return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}

export function validateAuth(mode, values) {
  const errors = {};
  if (mode === "register" && values.name.trim().length < 2)
    errors.name = "Informe seu nome com pelo menos 2 caracteres.";
  if (
    mode !== "reset" &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
  )
    errors.email = "Informe um e-mail válido.";
  if (mode !== "recover" && !values.password)
    errors.password = "Informe sua senha.";
  if (["register", "reset"].includes(mode)) {
    if (values.password.length < 8)
      errors.password = "Use pelo menos 8 caracteres.";
    if (values.confirmPassword !== values.password)
      errors.confirmPassword = "As senhas precisam ser iguais.";
  }
  return errors;
}

export function authErrorMessage(error) {
  const messages = {
    invalid_credentials: "E-mail ou senha incorretos.",
    email_not_confirmed: "Confirme seu e-mail antes de entrar.",
    user_already_exists:
      "Já existe uma conta com este e-mail. Entre ou recupere sua senha.",
    weak_password:
      "Escolha uma senha mais forte, com letras, números e símbolos.",
    same_password: "Escolha uma senha diferente da anterior.",
    over_email_send_rate_limit:
      "Aguarde alguns minutos antes de solicitar outro e-mail.",
    over_request_rate_limit:
      "Muitas tentativas. Aguarde alguns minutos e tente novamente.",
    otp_expired:
      "Este link expirou ou já foi utilizado. Solicite um novo link.",
    flow_state_expired:
      "Este acesso expirou. Inicie novamente no mesmo navegador.",
    flow_state_not_found:
      "Abra o link no navegador em que iniciou o acesso ou solicite outro link.",
    bad_code_verifier:
      "Abra o link no mesmo navegador em que iniciou o acesso.",
    provider_disabled: "O acesso com Google ainda não está disponível.",
    validation_failed: "Confira os dados informados e tente novamente.",
    unavailable: AUTH_UNAVAILABLE,
    access_denied: "O acesso não foi autorizado. Você pode tentar novamente.",
  };
  if (messages[error?.code]) return messages[error.code];
  if (
    error?.name === "AuthRetryableFetchError" ||
    /fetch|network/i.test(error?.message || "")
  )
    return "Não foi possível conectar. Confira sua conexão e tente novamente.";
  return "Não foi possível concluir o acesso. Tente novamente ou solicite um novo link.";
}

export function createAuthService(client, origin) {
  const auth = () => {
    if (!client)
      throw Object.assign(new Error(AUTH_UNAVAILABLE), { code: "unavailable" });
    return client.auth;
  };
  const result = async (request) => {
    const { data, error } = await request;
    if (error) throw error;
    return data;
  };
  const callback = (next) =>
    `${origin}/auth-callback.html?next=${encodeURIComponent(safeReturnTo(next))}`;
  return {
    login: ({ email, password }) =>
      result(auth().signInWithPassword({ email: email.trim(), password })),
    register: ({ name, email, password }, next) =>
      result(
        auth().signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: name.trim() },
            emailRedirectTo: callback(next),
          },
        }),
      ),
    google: (next) =>
      result(
        auth().signInWithOAuth({
          provider: "google",
          options: { redirectTo: callback(next) },
        }),
      ),
    recover: (email) =>
      result(
        auth().resetPasswordForEmail(email.trim(), {
          redirectTo: `${origin}/reset-password.html`,
        }),
      ),
    reset: (password) => result(auth().updateUser({ password })),
    updateName: (name) =>
      result(auth().updateUser({ data: { display_name: name.trim() } })),
    logout: () => result(auth().signOut({ scope: "local" })),
  };
}
