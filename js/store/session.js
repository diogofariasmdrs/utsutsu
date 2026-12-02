import { supabase, configured } from "../services/supabase.js";
import { authErrorMessage, createAuthService } from "../services/auth.js";
export const sessionState = {
  session: null,
  user: null,
  recovering: false,
  error: "",
  configured,
};
export const authService = createAuthService(supabase, location.origin);
let pending;
export function initSession() {
  if (pending) return pending;
  pending = (async () => {
    if (!supabase) return sessionState;
    supabase.auth.onAuthStateChange((event, session) => {
      sessionState.session = session;
      sessionState.user = session?.user || null;
      if (event === "PASSWORD_RECOVERY") sessionState.recovering = true;
      if (event === "SIGNED_OUT") sessionState.recovering = false;
      window.dispatchEvent(new Event("auth:change"));
    });
    try {
      const initialized = await supabase.auth.initialize();
      if (initialized.error) throw initialized.error;
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      sessionState.session = data.session;
      sessionState.user = data.session?.user || null;
    } catch (error) {
      sessionState.error = authErrorMessage(error);
    }
    return sessionState;
  })();
  return pending;
}
export async function requireSession() {
  await initSession();
  if (sessionState.recovering) {
    location.replace("/reset-password.html");
    return false;
  }
  if (!sessionState.user) {
    location.replace(
      "/login.html?next=" +
        encodeURIComponent(location.pathname + location.search),
    );
    return false;
  }
  return true;
}
