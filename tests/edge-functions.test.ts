// Unit tests for the Edge Function logic (run: node --experimental-strip-types tests/edge-functions.test.ts)
import { handleSubmit, handleTranslate, validate, detectLang, translateAll, LIMITS, type Env } from "../supabase/functions/_shared/core.ts";

let passed = 0, failed = 0;
const ok = (name: string, cond: boolean, extra = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? "  — " + extra : ""}`); };

/* ── Fake Supabase REST + DeepL ───────────────────────────── */
type Row = Record<string, any>;
function fakeWorld(opts: { deepl?: "ok" | "fail" | "partial"; admins?: string[] } = {}) {
  const rows: Row[] = [];
  let id = 0;
  const calls: string[] = [];
  const fetch = async (url: string | URL, init: RequestInit = {}): Promise<Response> => {
    const u = new URL(String(url));
    const method = (init.method || "GET").toUpperCase();
    calls.push(`${method} ${u.hostname}${u.pathname}`);
    if (u.hostname.includes("deepl")) {
      const body = JSON.parse(String(init.body));
      if (opts.deepl === "fail" || (opts.deepl === "partial" && body.target_lang === "AR")) return new Response("err", { status: 503 });
      return Response.json({ translations: [{ text: `[${body.target_lang}] ${body.text[0]}` }] });
    }
    if (u.pathname === "/rest/v1/rpc/is_admin") {
      const tok = String((init.headers as any)?.Authorization || "").replace("Bearer ", "");
      return Response.json((opts.admins || []).includes(tok));
    }
    if (u.pathname === "/rest/v1/reviews") {
      const filters = [...u.searchParams.entries()].filter(([k]) => k !== "select");
      const match = (r: Row) => filters.every(([k, v]) => {
        const [op, ...rest] = v.split("."); const val = rest.join(".");
        if (op === "eq") return String(r[k]) === val;
        if (op === "gte") return r[k] >= val;
        return true;
      });
      if (method === "HEAD") { const n = rows.filter(match).length; return new Response(null, { status: 200, headers: { "content-range": `0-${n}/${n}` } }); }
      if (method === "POST") {
        const row = { id: `00000000-0000-0000-0000-${String(++id).padStart(12, "0")}`, created_at: new Date().toISOString(), status: "pending", ...JSON.parse(String(init.body)) };
        row.status = "pending";
        rows.push(row); return Response.json([{ id: row.id }], { status: 201 });
      }
      if (method === "PATCH") { rows.filter(match).forEach((r) => Object.assign(r, JSON.parse(String(init.body)))); return new Response(null, { status: 204 }); }
      if (method === "GET") return Response.json(rows.filter(match));
    }
    return new Response("not found", { status: 404 });
  };
  return { rows, calls, fetch: fetch as typeof globalThis.fetch };
}
const env: Env = { SUPABASE_URL: "https://proj.supabase.co", SUPABASE_SERVICE_ROLE_KEY: "service-secret", ALLOWED_ORIGINS: "https://yassineboufares.github.io", IP_HASH_SALT: "salt", DEEPL_API_KEY: "key:fx" };
const req = (body: unknown, headers: Record<string, string> = {}) => new Request("https://proj.supabase.co/functions/v1/submit-review", {
  method: "POST", headers: { "content-type": "application/json", origin: "https://yassineboufares.github.io", "x-forwarded-for": "203.0.113.9", ...headers }, body: JSON.stringify(body),
});
const good = { name: "Sara M.", company: "Clinique Atlas", rating: 4.5, service: "Medical & Health Content", text: "Excellent montage, très professionnel et rapide. Merci !", site_lang: "fr", website: "", elapsed_ms: 12000 };

/* ── Validation ───────────────────────────────────────────── */
ok("valid input accepted", validate(good).ok);
ok("honeypot flagged as spam", (validate({ ...good, website: "x" }) as any).spam === true);
ok("too-fast submission flagged as spam", (validate({ ...good, elapsed_ms: 800 }) as any).spam === true);
ok("short name rejected", (validate({ ...good, name: "A" }) as any).field === "name");
ok("short text rejected", (validate({ ...good, text: "short" }) as any).field === "text");
ok("links rejected", (validate({ ...good, text: "Great work, visit https://spam.example now" }) as any).field === "links");
ok("rating 4.3 rejected", (validate({ ...good, rating: 4.3 }) as any).field === "rating");
ok("rating 0 accepted", validate({ ...good, rating: 0 }).ok);
ok("rating 5.5 rejected", (validate({ ...good, rating: 5.5 }) as any).field === "rating");
ok("HTML stripped", validate({ ...good, text: "<b>Very</b> good job on the video edit!" }).ok && (validate({ ...good, text: "<b>Very</b> good job on the video edit!" }) as any).data.text === "Very good job on the video edit!");
ok("detect Arabic", detectLang("عمل رائع ومونتاج احترافي جدا، شكرا لك") === "ar");
ok("detect French", detectLang("Très bon travail, je recommande vivement !") === "fr");
ok("detect English", detectLang("Great work and very fast delivery, thank you") === "en");

/* ── Submission flow ──────────────────────────────────────── */
{
  const w = fakeWorld({ deepl: "ok" });
  const res = await handleSubmit(req(good), env, { fetch: w.fetch, now: Date.now });
  const body = await res.json();
  ok("submit returns 201 pending", res.status === 201 && body.status === "pending");
  const r = w.rows[0];
  ok("stored as pending", r.status === "pending");
  ok("original preserved exactly", r.original_text === good.text && r.text_fr === good.text);
  ok("original language detected (fr)", r.original_lang === "fr");
  ok("translated to en + ar", r.text_en === `[EN-US] ${good.text}` && r.text_ar === `[AR] ${good.text}`);
  ok("translation_status done", r.translation_status === "done");
  ok("IP stored only as hash", typeof r.ip_hash === "string" && r.ip_hash.length === 64 && !JSON.stringify(r).includes("203.0.113.9"));
  ok("service key never returned to client", !JSON.stringify(body).includes("service-secret"));
}
{
  const w = fakeWorld({ deepl: "fail" });
  await handleSubmit(req(good), env, { fetch: w.fetch, now: Date.now });
  const r = w.rows[0];
  ok("translation failure keeps the review + original", r && r.original_text === good.text && r.translation_status === "failed" && !r.text_en);
}
{
  const w = fakeWorld({ deepl: "partial" });
  await handleSubmit(req(good), env, { fetch: w.fetch, now: Date.now });
  ok("partial translation marked partial", w.rows[0].translation_status === "partial" && !!w.rows[0].text_en && !w.rows[0].text_ar);
}
{
  const w = fakeWorld();
  const noProvider = { ...env, DEEPL_API_KEY: undefined };
  const res = await handleSubmit(req(good), noProvider, { fetch: w.fetch, now: Date.now });
  ok("works without a translation provider (original shown)", res.status === 201 && w.rows[0].translation_status === "failed" && w.rows[0].original_text === good.text);
}
{
  const w = fakeWorld();
  const res = await handleSubmit(req({ ...good, website: "http://bot" }), env, { fetch: w.fetch, now: Date.now });
  ok("honeypot: fake success, nothing stored", res.status === 201 && w.rows.length === 0);
}
{
  const w = fakeWorld();
  const res = await handleSubmit(req({ ...good, text: "bad" }), env, { fetch: w.fetch, now: Date.now });
  const b = await res.json();
  ok("invalid text → 400 with field", res.status === 400 && b.field === "text" && w.rows.length === 0);
}
{
  const w = fakeWorld({ deepl: "ok" });
  const statuses: number[] = [];
  for (let i = 0; i < LIMITS.perIpHour + 1; i++) statuses.push((await handleSubmit(req({ ...good, text: good.text + " " + i }), env, { fetch: w.fetch, now: Date.now })).status);
  ok(`rate limit: ${LIMITS.perIpHour} per hour per IP, then 429`, statuses.slice(0, LIMITS.perIpHour).every((s) => s === 201) && statuses.at(-1) === 429, statuses.join(","));
  const other = await handleSubmit(req({ ...good, text: good.text + " other" }, { "x-forwarded-for": "198.51.100.7" }), env, { fetch: w.fetch, now: Date.now });
  ok("other IP still allowed", other.status === 201);
}
{
  const w = fakeWorld();
  const res = await handleSubmit(req(good, { origin: "https://evil.example" }), env, { fetch: w.fetch, now: Date.now });
  ok("foreign origin blocked", res.status === 403 && w.rows.length === 0);
}
{
  const res = await handleSubmit(new Request("https://x/functions/v1/submit-review", { method: "OPTIONS", headers: { origin: "https://yassineboufares.github.io" } }), env, { fetch: fakeWorld().fetch, now: Date.now });
  ok("CORS preflight allows the site", res.headers.get("access-control-allow-origin") === "https://yassineboufares.github.io");
}
{
  const w = fakeWorld();
  const res = await handleSubmit(new Request("https://x/f", { method: "POST", headers: { origin: "https://yassineboufares.github.io" }, body: "{not json" }), env, { fetch: w.fetch, now: Date.now });
  ok("malformed JSON → 400", res.status === 400);
}

/* ── Admin re-translation ─────────────────────────────────── */
{
  const w = fakeWorld({ deepl: "fail", admins: ["admin-jwt"] });
  await handleSubmit(req(good), env, { fetch: w.fetch, now: Date.now });
  const id = w.rows[0].id;
  const treq = (tok?: string) => new Request("https://x/functions/v1/translate-review", { method: "POST", headers: { origin: "https://yassineboufares.github.io", ...(tok ? { authorization: `Bearer ${tok}` } : {}) }, body: JSON.stringify({ id }) });
  ok("translate-review: no token → 401", (await handleTranslate(treq(), env, { fetch: w.fetch, now: Date.now })).status === 401);
  ok("translate-review: non-admin → 403", (await handleTranslate(treq("visitor-jwt"), env, { fetch: w.fetch, now: Date.now })).status === 403);
  const w2 = { ...w, fetch: fakeWorld({ deepl: "ok", admins: ["admin-jwt"] }).fetch };
  // swap provider to working one but keep same rows
  const fetchOk: typeof fetch = async (url, init) => String(url).includes("deepl") ? w2.fetch(url, init) : w.fetch(url, init);
  const res = await handleTranslate(treq("admin-jwt"), env, { fetch: fetchOk, now: Date.now });
  ok("translate-review: admin re-translates", res.status === 200 && w.rows[0].translation_status === "done" && !!w.rows[0].text_ar);
}

/* ── Rendering helper parity ──────────────────────────────── */
{
  const tr = await translateAll("عمل رائع ومونتاج احترافي جدا", env, { fetch: fakeWorld({ deepl: "ok" }).fetch, now: Date.now });
  ok("Arabic original kept in text_ar, translated to fr/en", tr.original_lang === "ar" && tr.text_ar === "عمل رائع ومونتاج احترافي جدا" && tr.text_fr!.startsWith("[FR]") && tr.text_en!.startsWith("[EN-US]"));
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
