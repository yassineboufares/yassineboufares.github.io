// Public endpoint: POST /functions/v1/submit-review
// Validates, rate-limits, stores the review as "pending", then translates it once.
import { handleSubmit } from "../_shared/core.ts";

const env = () => ({
  SUPABASE_URL: Deno.env.get("SUPABASE_URL")!,
  SUPABASE_SERVICE_ROLE_KEY: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  ALLOWED_ORIGINS: Deno.env.get("ALLOWED_ORIGINS"),
  IP_HASH_SALT: Deno.env.get("IP_HASH_SALT"),
  DEEPL_API_KEY: Deno.env.get("DEEPL_API_KEY"),
  GOOGLE_TRANSLATE_API_KEY: Deno.env.get("GOOGLE_TRANSLATE_API_KEY"),
});

// deno-lint-ignore no-explicit-any
const runtime = (globalThis as any).EdgeRuntime;
const waitUntil = runtime?.waitUntil ? (p: Promise<unknown>) => runtime.waitUntil(p) : undefined;

Deno.serve((req) => handleSubmit(req, env(), { fetch, now: Date.now }, waitUntil));
