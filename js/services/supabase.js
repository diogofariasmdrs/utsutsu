import { createClient } from "@supabase/supabase-js";
import { AUTH_OPTIONS } from "./auth.js";
const url = import.meta.env.VITE_SUPABASE_URL,
  key = import.meta.env.VITE_SUPABASE_ANON_KEY;
// The SDK owns persistence, token refresh and the one-time PKCE code exchange.
// Only a publishable/anon key belongs in the browser; data access requires RLS.
export const supabase =
  url && key
    ? createClient(url, key, {
        auth: AUTH_OPTIONS,
      })
    : null;
export const configured = Boolean(supabase);
