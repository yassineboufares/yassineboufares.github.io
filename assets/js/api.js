/**
 * Minimal Supabase client (REST + Auth) using fetch — no SDK needed.
 * Only the public anon key is used in the browser; RLS policies decide what it can do.
 */
import { config } from "../../data/config.js";

export const configured = () => Boolean(config.supabaseUrl && config.supabaseAnonKey);
const base = () => config.supabaseUrl.replace(/\/+$/, "");
// Public calls send only the apikey (works with legacy anon keys and new publishable keys);
// admin calls add the signed-in user's access token.
const headers = (token, extra = {}) => ({
  apikey: config.supabaseAnonKey,
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  "Content-Type": "application/json",
  ...extra,
});

/** Columns that anonymous visitors may read (matches the column GRANT in the migration). */
export const PUBLIC_COLUMNS = "id,created_at,name,service,rating,body,lang,text_ar,text_fr,text_en";

export class ApiError extends Error {
  constructor(status, body) { super(body?.message || body?.error || `HTTP ${status}`); this.status = status; this.body = body; }
}
async function request(path, opts = {}) {
  const res = await fetch(base() + path, opts);
  const text = await res.text();
  let body = null;
  try { body = text ? JSON.parse(text) : null; } catch { body = { message: text }; }
  if (!res.ok) throw new ApiError(res.status, body);
  return body;
}

/* ── Public ───────────────────────────────────────────── */
export function fetchApprovedReviews() {
  return request(`/rest/v1/reviews?select=${PUBLIC_COLUMNS}&status=eq.approved&order=created_at.desc&limit=300`, { headers: headers() });
}
/**
 * Public insert (RLS: visitors may insert, never update/delete). The database trigger validates it,
 * blocks spam and always stores it as "pending": it appears only after approval in /admin/.
 */
export function submitReview({ name, service, rating, body, lang, hp, form_ms }) {
  return request(`/rest/v1/reviews`, {
    method: "POST",
    headers: headers(null, { Prefer: "return=minimal" }),
    body: JSON.stringify({ name, service: service || null, rating, body, lang, hp: hp || null, form_ms }),
  });
}

/**
 * Public contact message (RLS: visitors may insert only, never read). The trigger validates it,
 * blocks spam and rate-limits; messages are read in /admin/.
 */
export function submitMessage({ name, email, service, body, lang, hp, form_ms }) {
  return request(`/rest/v1/contact_messages`, {
    method: "POST",
    headers: headers(null, { Prefer: "return=minimal" }),
    body: JSON.stringify({ name, email, service: service || null, body, lang, hp: hp || null, form_ms }),
  });
}

/* ── Admin (authenticated) ────────────────────────────── */
const SESSION_KEY = "yb-admin-session";
export const session = {
  get() { try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch { return null; } },
  set(s) { sessionStorage.setItem(SESSION_KEY, JSON.stringify(s)); },
  clear() { sessionStorage.removeItem(SESSION_KEY); },
};
function storeSession(data) {
  const s = { access_token: data.access_token, refresh_token: data.refresh_token, expires_at: Date.now() + (data.expires_in || 3600) * 1000, email: data.user?.email };
  session.set(s);
  return s;
}
export async function signIn(email, password) {
  const data = await request(`/auth/v1/token?grant_type=password`, { method: "POST", headers: headers(), body: JSON.stringify({ email, password }) });
  return storeSession(data);
}
async function token() {
  let s = session.get();
  if (!s) throw new ApiError(401, { message: "Not signed in" });
  if (Date.now() > s.expires_at - 60_000) {
    const data = await request(`/auth/v1/token?grant_type=refresh_token`, { method: "POST", headers: headers(), body: JSON.stringify({ refresh_token: s.refresh_token }) });
    s = storeSession(data);
  }
  return s.access_token;
}
export async function signOut() {
  try { await request(`/auth/v1/logout`, { method: "POST", headers: headers(await token()) }); } catch {}
  session.clear();
}
export async function isAdmin() {
  return request(`/rest/v1/rpc/is_admin`, { method: "POST", headers: headers(await token()), body: "{}" });
}
export async function listReviews() {
  return request(`/rest/v1/reviews?select=*&order=created_at.desc&limit=500`, { headers: headers(await token()) });
}
export async function updateReview(id, patch) {
  return request(`/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH", headers: headers(await token(), { Prefer: "return=representation" }), body: JSON.stringify(patch),
  });
}
export async function deleteReview(id) {
  return request(`/rest/v1/reviews?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: headers(await token()) });
}
export async function listMessages() {
  return request(`/rest/v1/contact_messages?select=id,created_at,name,email,service,body,lang,status&order=created_at.desc&limit=500`, { headers: headers(await token()) });
}
export async function updateMessage(id, patch) {
  return request(`/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH", headers: headers(await token(), { Prefer: "return=representation" }), body: JSON.stringify(patch),
  });
}
export async function deleteMessage(id) {
  return request(`/rest/v1/contact_messages?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: headers(await token()) });
}
