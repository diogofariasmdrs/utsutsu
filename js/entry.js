// Redirect legacy URLs before importing Supabase: a PKCE code must be exchanged once.
import { redirectLegacy } from "./components/navigation.js";
if (!redirectLegacy()) import("./main.js");
