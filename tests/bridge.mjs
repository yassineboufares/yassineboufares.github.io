// Local stand-in for Supabase's HTTP layer, backed by the REAL Postgres with the migration applied.
// Each request runs as the role Supabase would use (anon / authenticated) with request.headers set,
// so RLS policies, column grants, triggers and rate limits are the real ones.
import http from "node:http";
import pg from "pg";
const pool = new pg.Pool({ host: "/tmp/pgsock", port: 5433, user: "postgres", database: process.env.DB || "live" });
const ADMIN = { email: "admin@example.com", password: "correct-horse", token: "test-admin-token", sub: "11111111-1111-1111-1111-111111111111" };
const ident = (s) => { if (!/^[a-z_][a-z0-9_]*$/.test(s)) throw Object.assign(new Error("bad identifier"), { code: "PGRST100" }); return `"${s}"`; };
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "apikey, authorization, content-type, prefer", "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS" };
const send = (res, status, body) => { res.writeHead(status, { ...cors, "Content-Type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body)); };

async function asRole(req, fn) {
  const c = await pool.connect();
  try {
    await c.query("begin");
    const authed = req.headers.authorization === `Bearer ${ADMIN.token}`;
    await c.query(`set local role ${authed ? "authenticated" : "anon"}`);
    await c.query("select set_config('request.headers', $1, true)", [JSON.stringify({ "x-forwarded-for": req.headers["x-test-ip"] || "127.0.0.1" })]);
    if (authed) await c.query("select set_config('request.jwt.claim.sub', $1, true)", [ADMIN.sub]);
    const out = await fn(c);
    await c.query("commit");
    return out;
  } catch (e) { await c.query("rollback").catch(() => {}); throw e; } finally { c.release(); }
}
function filters(url) {
  const where = [], vals = [];
  for (const [k, v] of url.searchParams) {
    if (["select", "order", "limit"].includes(k)) continue;
    const m = v.match(/^(eq|gte)\.(.*)$/); if (!m) continue;
    vals.push(m[2]); where.push(`${ident(k)} ${m[1] === "eq" ? "=" : ">="} $${vals.length}`);
  }
  return { where: where.length ? "where " + where.join(" and ") : "", vals };
}
const body = (req) => new Promise((r) => { let d = ""; req.on("data", (c) => (d += c)); req.on("end", () => r(d ? JSON.parse(d) : {})); });

http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return send(res, 204);
  const url = new URL(req.url, "http://x");
  try {
    if (url.pathname === "/auth/v1/token") {
      const b = await body(req);
      return b.email === ADMIN.email && b.password === ADMIN.password
        ? send(res, 200, { access_token: ADMIN.token, refresh_token: "r", expires_in: 3600, user: { email: ADMIN.email } })
        : send(res, 400, { error: "invalid_grant" });
    }
    if (url.pathname === "/auth/v1/logout") return send(res, 204);
    if (url.pathname === "/rest/v1/rpc/is_admin") return send(res, 200, await asRole(req, async (c) => (await c.query("select public.is_admin() as a")).rows[0].a));
    if (url.pathname === "/rest/v1/reviews") {
      const { where, vals } = filters(url);
      if (req.method === "GET") {
        const cols = (url.searchParams.get("select") || "*").split(",").map((c) => (c === "*" ? "*" : ident(c))).join(",");
        const order = url.searchParams.get("order") === "created_at.desc" ? "order by created_at desc" : "";
        const limit = Math.min(1000, Number(url.searchParams.get("limit")) || 1000);
        return send(res, 200, await asRole(req, async (c) => (await c.query(`select ${cols} from public.reviews ${where} ${order} limit ${limit}`, vals)).rows));
      }
      if (req.method === "POST") {
        const b = await body(req); const keys = Object.keys(b);
        await asRole(req, (c) => c.query(`insert into public.reviews (${keys.map(ident).join(",")}) values (${keys.map((_, i) => "$" + (i + 1)).join(",")})`, keys.map((k) => b[k])));
        return send(res, 201);
      }
      if (req.method === "PATCH") {
        const b = await body(req); const keys = Object.keys(b);
        const rows = await asRole(req, async (c) => (await c.query(`update public.reviews set ${keys.map((k, i) => `${ident(k)} = $${vals.length + i + 1}`).join(", ")} ${where} returning *`, [...vals, ...keys.map((k) => b[k])])).rows);
        return send(res, 200, rows);
      }
      if (req.method === "DELETE") { await asRole(req, (c) => c.query(`delete from public.reviews ${where}`, vals)); return send(res, 204); }
    }
    send(res, 404, { message: "not found" });
  } catch (e) {
    // PostgREST-style error body: 42501 (permission) → 401/403, everything else → 400
    const status = e.code === "42501" ? (req.headers.authorization ? 403 : 401) : 400;
    send(res, status, { code: e.code, message: e.message, details: e.detail || null, hint: null });
  }
}).listen(54321, () => console.log("bridge on :54321"));
