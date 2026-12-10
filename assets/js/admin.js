/**
 * Private review moderation dashboard.
 * Security is enforced by Supabase (Auth + Row Level Security), not by this page:
 * without an administrator account, every request here is refused by the database.
 */
import { configured, session, signIn, signOut, isAdmin, listReviews, updateReview, deleteReview, retranslate } from "./api.js";
import { t, lang, fmtDate } from "./i18n.js";
import { langSwitch, esc } from "./site.js";
import { setLang } from "./i18n.js";
import { starsHTML } from "./reviews.js";

const root = document.getElementById("admin");
let rows = [];
let filter = "pending";
let message = "";

const LANG_NAME = (c) => t("lang." + c);

function shell(inner) {
  root.innerHTML = `
    <header class="admin-head">
      <div class="brand"><span class="brand-mark" aria-hidden="true">YB</span><h1>${t("adm.title")}</h1></div>
      <div class="admin-head-actions">
        ${langSwitch()}
        <a class="text-link" href="../index.html">${t("adm.backToSite")}</a>
      </div>
    </header>
    <p class="admin-toast" role="status" aria-live="polite">${esc(message)}</p>
    ${inner}`;
  root.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => setLang(b.dataset.lang)));
}

function loginView(error = "") {
  shell(`
    <form class="admin-login glass" id="login" novalidate>
      <h2>${t("adm.login")}</h2>
      <div class="field"><label for="a-email">${t("adm.email")}</label><input id="a-email" type="email" autocomplete="username" dir="ltr" required></div>
      <div class="field"><label for="a-pass">${t("adm.password")}</label><input id="a-pass" type="password" autocomplete="current-password" dir="ltr" required></div>
      ${error ? `<p class="form-error" role="alert">${esc(error)}</p>` : ""}
      <button class="btn btn-primary btn-block" type="submit"><span class="btn-label">${t("adm.login")}</span></button>
    </form>`);
  root.querySelector("#login").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.currentTarget.querySelector("button");
    btn.disabled = true;
    try {
      await signIn(root.querySelector("#a-email").value.trim(), root.querySelector("#a-pass").value);
      await enter();
    } catch { loginView(t("adm.badLogin")); }
  });
}

async function enter() {
  try {
    if (!(await isAdmin())) { await signOut(); return loginView(t("adm.notAdmin")); }
    rows = await listReviews();
    dashboard();
  } catch (e) {
    if (e.status === 401) { session.clear(); return loginView(); }
    message = t("adm.failed", { msg: e.message }); dashboard();
  }
}

function counts() {
  const c = { pending: 0, approved: 0, rejected: 0, all: rows.length };
  rows.forEach((r) => c[r.status]++);
  return c;
}

function card(r) {
  const orig = r.original_lang || "en";
  const others = ["ar", "fr", "en"].filter((l) => l !== orig);
  return `
  <article class="admin-card glass" data-id="${esc(r.id)}" data-status="${r.status}">
    <header class="admin-card-head">
      <div>
        <p class="admin-status s-${r.status}">${t("adm." + r.status)}</p>
        <h3 dir="auto">${esc(r.name)}${r.company ? ` <small dir="auto">· ${esc(r.company)}</small>` : ""}</h3>
        <p class="admin-meta">${starsHTML(r.rating, { size: 15 })} <b dir="ltr">${r.rating}/5</b> · ${r.service ? esc(r.service) + " · " : ""}<time datetime="${esc(r.created_at)}">${fmtDate(r.created_at)}</time> · ${t("adm.trStatus", { s: esc(r.translation_status) })}</p>
        ${r.translation_error ? `<p class="admin-meta warn">${esc(r.translation_error)}</p>` : ""}
      </div>
      <div class="admin-actions">
        ${r.status !== "approved" ? `<button class="btn btn-primary btn-sm" data-act="approve"><span class="btn-label">${t("adm.approve")}</span></button>` : ""}
        ${r.status !== "rejected" ? `<button class="btn btn-glass btn-sm" data-act="reject"><span class="btn-label">${t("adm.reject")}</span></button>` : ""}
        <button class="btn btn-ghost btn-sm" data-act="delete"><span class="btn-label">${t("adm.delete")}</span></button>
      </div>
    </header>
    <div class="admin-fields">
      <div class="field-row">
        <div class="field"><label>${t("rf.name")}</label><input data-f="name" value="${esc(r.name)}" dir="auto"></div>
        <div class="field"><label>${t("rf.company")}</label><input data-f="company" value="${esc(r.company || "")}" dir="auto"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>${t("rf.rating")}</label><input data-f="rating" type="number" min="0" max="5" step="0.5" value="${r.rating}" dir="ltr"></div>
        <div class="field"><label>${t("lang.label")}</label>
          <select data-f="original_lang">${["ar", "fr", "en"].map((l) => `<option value="${l}" ${l === orig ? "selected" : ""}>${LANG_NAME(l)}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label>${t("adm.original", { lang: LANG_NAME(orig) })}</label>
        <textarea data-f="original_text" rows="4" dir="auto" lang="${orig}">${esc(r.original_text)}</textarea></div>
      ${others.map((l) => `
      <div class="field"><label>${t("adm.translation", { lang: LANG_NAME(l) })}</label>
        <textarea data-f="text_${l}" rows="4" dir="${l === "ar" ? "rtl" : "ltr"}" lang="${l}">${esc(r["text_" + l] || "")}</textarea></div>`).join("")}
      <div class="form-actions">
        <button class="btn btn-glass btn-sm" data-act="retranslate"><span class="btn-label">${t("adm.retranslate")}</span></button>
        <button class="btn btn-primary btn-sm" data-act="save"><span class="btn-label">${t("adm.save")}</span></button>
      </div>
    </div>
  </article>`;
}

function dashboard() {
  const c = counts();
  const list = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  shell(`
    <div class="admin-toolbar">
      <div class="cat-tabs glass" role="tablist">
        <ul role="list">${["pending", "approved", "rejected", "all"].map((f) => `
          <li><a href="#${f}" role="tab" data-filter="${f}" ${f === filter ? 'aria-current="page" aria-selected="true"' : 'aria-selected="false"'}>${t("adm." + f)}<em>${c[f]}</em></a></li>`).join("")}</ul>
      </div>
      <div class="admin-toolbar-actions">
        <button class="btn btn-glass btn-sm" data-refresh><span class="btn-label">${t("adm.refresh")}</span></button>
        <button class="btn btn-ghost btn-sm" data-logout><span class="btn-label">${t("adm.logout")}</span></button>
      </div>
    </div>
    <div class="admin-list">${list.length ? list.map(card).join("") : `<p class="admin-empty">${t("adm.empty")}</p>`}</div>`);

  root.querySelectorAll("[data-filter]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); filter = a.dataset.filter; message = ""; dashboard(); }));
  root.querySelector("[data-refresh]").addEventListener("click", () => { message = ""; enter(); });
  root.querySelector("[data-logout]").addEventListener("click", async () => { await signOut(); message = ""; loginView(); });
  root.querySelectorAll(".admin-card").forEach((el) => el.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (btn) act(el, btn.dataset.act, btn);
  }));
}

async function act(el, action, btn) {
  const id = el.dataset.id;
  const r = rows.find((x) => x.id === id);
  btn.disabled = true;
  try {
    if (action === "approve" || action === "reject") {
      const [updated] = await updateReview(id, { status: action === "approve" ? "approved" : "rejected" });
      Object.assign(r, updated);
      message = `${r.name}: ${t("adm." + updated.status)}`;
    } else if (action === "delete") {
      if (!confirm(t("adm.confirmDelete"))) { btn.disabled = false; return; }
      await deleteReview(id);
      rows = rows.filter((x) => x.id !== id);
      message = `${r.name}: ${t("adm.delete")} ✓`;
    } else if (action === "save") {
      const patch = {};
      el.querySelectorAll("[data-f]").forEach((f) => {
        const k = f.dataset.f;
        let v = f.value;
        if (k === "rating") v = Math.round(Number(v) * 2) / 2;
        else v = v.trim() || (k === "company" ? null : v.trim());
        if (String(v ?? "") !== String(r[k] ?? "")) patch[k] = v;
      });
      // Keep the original-language column in sync with the original text.
      const ol = patch.original_lang || r.original_lang;
      if (patch.original_text || patch.original_lang) patch["text_" + ol] = patch.original_text ?? r.original_text;
      if (Object.keys(patch).some((k) => k.startsWith("text_"))) patch.translation_status = "manual";
      if (Object.keys(patch).length) {
        const [updated] = await updateReview(id, patch);
        Object.assign(r, updated);
      }
      message = t("adm.saved");
    } else if (action === "retranslate") {
      const res = await retranslate(id);
      Object.assign(r, res);
      message = t("adm.trStatus", { s: res.translation_status });
    }
  } catch (e) {
    if (e.status === 401) { session.clear(); return loginView(); }
    message = t("adm.failed", { msg: e.message });
  }
  dashboard();
}

function start() {
  if (!configured()) return shell(`<div class="admin-login glass"><p class="rev-closed">${t("adm.notConfigured")}</p></div>`);
  session.get() ? enter() : loginView();
}
document.addEventListener("langchange", () => (session.get() && rows.length ? dashboard() : start()));
start();
