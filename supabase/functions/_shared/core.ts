// Shared logic for the review Edge Functions.
// Pure TypeScript + Web APIs only (fetch, crypto.subtle, Request/Response),
// so it runs in Supabase (Deno) and in Node tests unchanged.

export type Lang = "ar" | "fr" | "en";
export const LANGS: Lang[] = ["ar", "fr", "en"];

export interface Env {
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  ALLOWED_ORIGINS?: string;      // comma-separated, e.g. "https://yassineboufares.github.io"
  IP_HASH_SALT?: string;         // any long random string
  DEEPL_API_KEY?: string;        // preferred translation provider
  GOOGLE_TRANSLATE_API_KEY?: string; // alternative provider
}
export interface Deps { fetch: typeof fetch; now: () => number }

/* ── HTTP helpers ─────────────────────────────────────────── */
export function corsHeaders(req: Request, env: Env): Record<string, string> {
  const allowed = (env.ALLOWED_ORIGINS || "https://yassineboufares.github.io")
    .split(",").map((s) => s.trim()).filter(Boolean);
  const origin = req.headers.get("origin") || "";
  return {
    "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
export function json(body: unknown, status: number, headers: Record<string, string>): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });
}
export function originAllowed(req: Request, env: Env): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients are still rate limited and validated
  const allowed = (env.ALLOWED_ORIGINS || "https://yassineboufares.github.io").split(",").map((s) => s.trim());
  return allowed.includes(origin);
}

/* ── Validation ───────────────────────────────────────────── */
export function clean(s: unknown, max: number): string {
  if (typeof s !== "string") return "";
  return s.normalize("NFC")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​⁠﻿]/g, "") // control & zero-width chars
    .replace(/<[^>]*>/g, "")             // no HTML
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

export interface ReviewInput { name: string; company: string | null; rating: number; service: string | null; text: string; site_lang: Lang | null }
export type Validation = { ok: true; data: ReviewInput } | { ok: false; field: string; spam?: boolean };

export function validate(body: Record<string, unknown>): Validation {
  if (typeof body.website === "string" && body.website.trim() !== "") return { ok: false, field: "website", spam: true }; // honeypot
  const elapsed = Number(body.elapsed_ms);
  if (!Number.isFinite(elapsed) || elapsed < 3000) return { ok: false, field: "timing", spam: true }; // filled in < 3 s → bot
  const name = clean(body.name, 200);
  if (name.length < 2 || name.length > 80) return { ok: false, field: "name" };
  const text = clean(body.text, 4000);
  if (text.length < 10 || text.length > 2000) return { ok: false, field: "text" };
  if (/(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|ru|xyz|top|info)\b)/i.test(text + " " + name)) return { ok: false, field: "links" };
  const rating = Number(body.rating);
  if (!Number.isFinite(rating) || rating < 0 || rating > 5 || Math.round(rating * 2) !== rating * 2) return { ok: false, field: "rating" };
  const company = clean(body.company, 120) || null;
  const service = clean(body.service, 80) || null;
  const siteLang = LANGS.includes(body.site_lang as Lang) ? (body.site_lang as Lang) : null;
  return { ok: true, data: { name, company, rating, service, text, site_lang: siteLang } };
}

/* ── Language detection (fallback when the provider doesn't say) ── */
export function detectLang(text: string): Lang {
  const letters = text.replace(/[^\p{L}]/gu, "");
  const arabic = (text.match(/[؀-ۿݐ-ݿ]/g) || []).length;
  if (letters.length && arabic / letters.length > 0.3) return "ar";
  const t = ` ${text.toLowerCase()} `;
  const fr = (t.match(/[éèêëàâçùûôîï]/g) || []).length * 2 +
    (t.match(/\s(le|la|les|un|une|des|et|est|très|je|vous|nous|pour|avec|merci|travail|vidéo|c'est|j'ai|qui|que|du|au)\s/g) || []).length;
  const en = (t.match(/\s(the|and|is|very|i|you|we|for|with|thank|thanks|work|video|it's|was|great|of|to|my)\s/g) || []).length;
  return fr > en ? "fr" : "en";
}

/* ── Translation ─────────────────────────────────────────── */
const DEEPL_TARGET: Record<Lang, string> = { ar: "AR", fr: "FR", en: "EN-US" };
const DEEPL_SOURCE: Record<Lang, string> = { ar: "AR", fr: "FR", en: "EN" };

export async function translateOne(text: string, from: Lang, to: Lang, env: Env, deps: Deps): Promise<string> {
  if (env.DEEPL_API_KEY) {
    const host = env.DEEPL_API_KEY.endsWith(":fx") ? "https://api-free.deepl.com" : "https://api.deepl.com";
    const res = await deps.fetch(`${host}/v2/translate`, {
      method: "POST",
      headers: { "Authorization": `DeepL-Auth-Key ${env.DEEPL_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ text: [text], source_lang: DEEPL_SOURCE[from], target_lang: DEEPL_TARGET[to], preserve_formatting: true }),
    });
    if (!res.ok) throw new Error(`DeepL ${res.status}`);
    const data = await res.json();
    const out = data?.translations?.[0]?.text;
    if (!out) throw new Error("DeepL empty");
    return out;
  }
  if (env.GOOGLE_TRANSLATE_API_KEY) {
    const res = await deps.fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(env.GOOGLE_TRANSLATE_API_KEY)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ q: text, source: from, target: to, format: "text" }),
    });
    if (!res.ok) throw new Error(`Google ${res.status}`);
    const data = await res.json();
    const out = data?.data?.translations?.[0]?.translatedText;
    if (!out) throw new Error("Google empty");
    return out;
  }
  throw new Error("No translation provider configured");
}

export interface TranslationResult {
  original_lang: Lang;
  text_ar: string | null; text_fr: string | null; text_en: string | null;
  translation_status: "done" | "partial" | "failed";
  translation_error: string | null;
}

/** Translate into the two other languages. Never throws: failures fall back to the original. */
export async function translateAll(text: string, env: Env, deps: Deps, from?: Lang): Promise<TranslationResult> {
  const src = from || detectLang(text);
  const result: TranslationResult = { original_lang: src, text_ar: null, text_fr: null, text_en: null, translation_status: "done", translation_error: null };
  (result as any)[`text_${src}`] = text; // original preserved exactly
  const errors: string[] = [];
  await Promise.all(LANGS.filter((l) => l !== src).map(async (to) => {
    try { (result as any)[`text_${to}`] = clean(await translateOne(text, src, to, env, deps), 4000); }
    catch (e) { errors.push(`${to}: ${(e as Error).message}`); }
  }));
  if (errors.length === 2) result.translation_status = "failed";
  else if (errors.length) result.translation_status = "partial";
  result.translation_error = errors.length ? errors.join("; ").slice(0, 500) : null;
  return result;
}

/* ── Database (PostgREST with the service role — server side only) ── */
export function db(env: Env, deps: Deps) {
  const base = `${env.SUPABASE_URL.replace(/\/+$/, "")}/rest/v1`;
  const headers = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" };
  return {
    async count(query: string): Promise<number> {
      const res = await deps.fetch(`${base}/reviews?select=id&${query}`, { method: "HEAD", headers: { ...headers, Prefer: "count=exact" } });
      if (!res.ok) throw new Error(`count ${res.status}`);
      const range = res.headers.get("content-range") || "*/0";
      return Number(range.split("/")[1]) || 0;
    },
    async insert(row: Record<string, unknown>): Promise<{ id: string }> {
      const res = await deps.fetch(`${base}/reviews?select=id`, { method: "POST", headers: { ...headers, Prefer: "return=representation" }, body: JSON.stringify(row) });
      if (!res.ok) throw new Error(`insert ${res.status}: ${await res.text()}`);
      return (await res.json())[0];
    },
    async get(id: string): Promise<Record<string, any> | null> {
      const res = await deps.fetch(`${base}/reviews?select=*&id=eq.${encodeURIComponent(id)}`, { headers });
      if (!res.ok) throw new Error(`get ${res.status}`);
      return (await res.json())[0] || null;
    },
    async update(id: string, patch: Record<string, unknown>): Promise<void> {
      const res = await deps.fetch(`${base}/reviews?id=eq.${encodeURIComponent(id)}`, { method: "PATCH", headers, body: JSON.stringify(patch) });
      if (!res.ok) throw new Error(`update ${res.status}: ${await res.text()}`);
    },
  };
}

export async function hashIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${ip}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export function clientIp(req: Request): string {
  return (req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") ||
          (req.headers.get("x-forwarded-for") || "").split(",")[0] || "unknown").trim();
}

/* ── Rate limits ─────────────────────────────────────────── */
export const LIMITS = { perIpHour: 3, perIpDay: 6, globalHour: 40 };

/* ── Handler: submit-review (public, no login) ───────────── */
export async function handleSubmit(req: Request, env: Env, deps: Deps, waitUntil?: (p: Promise<unknown>) => void): Promise<Response> {
  const cors = corsHeaders(req, env);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
  if (!originAllowed(req, env)) return json({ error: "forbidden_origin" }, 403, cors);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400, cors); }
  if (!body || typeof body !== "object") return json({ error: "invalid_body" }, 400, cors);

  const v = validate(body);
  if (!v.ok) {
    // Bots get a fake success so they don't learn what tripped the filter.
    if (v.spam) return json({ ok: true }, 201, cors);
    return json({ error: "validation", field: v.field }, 400, cors);
  }

  const store = db(env, deps);
  const ipHash = await hashIp(clientIp(req), env.IP_HASH_SALT || "change-me");
  const hourAgo = new Date(deps.now() - 3600_000).toISOString();
  const dayAgo = new Date(deps.now() - 86400_000).toISOString();
  try {
    const [ipHour, ipDay, globalHour] = await Promise.all([
      store.count(`ip_hash=eq.${ipHash}&created_at=gte.${hourAgo}`),
      store.count(`ip_hash=eq.${ipHash}&created_at=gte.${dayAgo}`),
      store.count(`created_at=gte.${hourAgo}`),
    ]);
    if (ipHour >= LIMITS.perIpHour || ipDay >= LIMITS.perIpDay) return json({ error: "rate_limited" }, 429, { ...cors, "Retry-After": "3600" });
    if (globalHour >= LIMITS.globalHour) return json({ error: "busy" }, 429, { ...cors, "Retry-After": "900" });
  } catch (e) {
    return json({ error: "server_error" }, 500, cors);
  }

  let row: { id: string };
  try {
    row = await store.insert({
      name: v.data.name, company: v.data.company, rating: v.data.rating, service: v.data.service,
      original_text: v.data.text, original_lang: detectLang(v.data.text), site_lang: v.data.site_lang,
      ip_hash: ipHash, translation_status: "pending",
    });
  } catch (e) {
    return json({ error: "server_error" }, 500, cors);
  }

  // Translate once, store it, never again on page views.
  const job = translateAll(v.data.text, env, deps).then((tr) => store.update(row.id, { ...tr })).catch(() => {});
  if (waitUntil) waitUntil(job); else await job;

  return json({ ok: true, id: row.id, status: "pending" }, 201, cors);
}

/* ── Handler: translate-review (admins only) ─────────────── */
export async function handleTranslate(req: Request, env: Env, deps: Deps): Promise<Response> {
  const cors = corsHeaders(req, env);
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);

  const auth = req.headers.get("authorization") || "";
  const token = auth.replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "unauthorized" }, 401, cors);
  const base = env.SUPABASE_URL.replace(/\/+$/, "");
  // Verify the user's JWT and admin flag *as that user* (RLS-protected RPC).
  const check = await deps.fetch(`${base}/rest/v1/rpc/is_admin`, {
    method: "POST", headers: { apikey: req.headers.get("apikey") || env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: "{}",
  });
  if (!check.ok || (await check.json()) !== true) return json({ error: "forbidden" }, 403, cors);

  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return json({ error: "invalid_json" }, 400, cors); }
  const id = typeof body.id === "string" ? body.id : "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "invalid_id" }, 400, cors);

  const store = db(env, deps);
  const review = await store.get(id);
  if (!review) return json({ error: "not_found" }, 404, cors);
  const from = LANGS.includes(review.original_lang) ? review.original_lang as Lang : undefined;
  const tr = await translateAll(review.original_text, env, deps, from);
  await store.update(id, { ...tr });
  return json({ ok: true, ...tr }, 200, cors);
}
