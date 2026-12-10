// Admin-only endpoint: POST /functions/v1/translate-review  { id }
// Re-runs the automatic translation for one review (after the admin edits the original, for example).
import { handleTranslate } from "../_shared/core.ts";

const env = () => ({
  SUPABASE_URL: Deno.env.get("SUPABASE_URL")!,
  SUPABASE_SERVICE_ROLE_KEY: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  ALLOWED_ORIGINS: Deno.env.get("ALLOWED_ORIGINS"),
  DEEPL_API_KEY: Deno.env.get("DEEPL_API_KEY"),
  GOOGLE_TRANSLATE_API_KEY: Deno.env.get("GOOGLE_TRANSLATE_API_KEY"),
});

Deno.serve((req) => handleTranslate(req, env(), { fetch, now: Date.now }));
