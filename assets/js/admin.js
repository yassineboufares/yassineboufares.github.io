/**
 * Private review moderation dashboard.
 * Security is enforced by Supabase (Auth + Row Level Security), not by this page:
 * without an administrator account, every request here is refused by the database.
 */
import { configured, session, signIn, signOut, isAdmin, listReviews, updateReview, deleteReview, listMessages, updateMessage, deleteMessage } from "./api.js";
import { t, lang, fmtDate } from "./i18n.js";
import { langSwitch, esc, brandLogo } from "./site.js";
import { setLang } from "./i18n.js";
import { starsHTML } from "./reviews.js";

const root = document.getElementById("admin");
let rows = [];
let filter = "pending";
let message = "";
let section = "messages";   // "messages" | "reviews"
let msgs = [];
let msgFilter = "new";
const MSG_CLASS = { new: "pending", read: "approved", archived: "rejected" };
const MSG_LABEL = { new: "adm.msgNew", read: "adm.msgRead", archived: "adm.msgArchived" };

const LANG_NAME = (c) => t("lang." + c);

function shell(inner) {
  root.innerHTML = `
    <header class="admin-head">
      <div class="brand">${brandLogo()}<h1>${t("adm.title")}</h1></div>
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
    [rows, msgs] = await Promise.all([listReviews(), listMessages().catch(() => [])]);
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
  const orig = r.lang || "en";
  const others = ["ar", "fr", "en"].filter((l) => l !== orig);
  return `
  <article class="admin-card glass" data-id="${esc(r.id)}" data-status="${r.status}">
    <header class="admin-card-head">
      <div>
        <p class="admin-status s-${r.status}">${t("adm." + r.status)}</p>
        <h3 dir="auto">${esc(r.name)}${r.service ? ` <small dir="auto">· ${esc(r.service)}</small>` : ""}</h3>
        <p class="admin-meta">${Number(r.rating) > 0 ? `${starsHTML(r.rating, { size: 15 })} <b dir="ltr">${Number(r.rating)}/5</b>` : t("rf.ratingNone")} · <time datetime="${esc(r.created_at)}">${fmtDate(r.created_at)}</time></p>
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
        <div class="field"><label>${t("rf.service")}</label><input data-f="service" value="${esc(r.service || "")}" dir="auto" maxlength="80"></div>
      </div>
      <div class="field-row">
        <div class="field"><label>${t("rf.rating")}</label><input data-f="rating" type="number" min="0" max="5" step="1" value="${Number(r.rating) || 0}" dir="ltr"></div>
        <div class="field"><label>${t("lang.label")}</label>
          <select data-f="lang">${["ar", "fr", "en"].map((l) => `<option value="${l}" ${l === orig ? "selected" : ""}>${LANG_NAME(l)}</option>`).join("")}</select></div>
      </div>
      <div class="field"><label>${t("adm.original", { lang: LANG_NAME(orig) })}</label>
        <textarea data-f="body" rows="4" dir="auto" lang="${orig}">${esc(r.body)}</textarea></div>
      <p class="admin-meta">${t("adm.manualTr")}</p>
      ${others.map((l) => `
      <div class="field"><label>${t("adm.translation", { lang: LANG_NAME(l) })}</label>
        <textarea data-f="text_${l}" rows="3" dir="${l === "ar" ? "rtl" : "ltr"}" lang="${l}">${esc(r["text_" + l] || "")}</textarea></div>`).join("")}
      <div class="form-actions">
        <button class="btn btn-primary btn-sm" data-act="save"><span class="btn-label">${t("adm.save")}</span></button>
      </div>
    </div>
  </article>`;
}

function sectionTabs() {
  const nNew = msgs.filter((m) => m.status === "new").length;
  const nPending = rows.filter((r) => r.status === "pending").length;
  return `
    <nav class="cat-tabs glass admin-sections" aria-label="${t("adm.title")}">
      <ul role="list">
        <li><a href="#messages" data-section="messages" ${section === "messages" ? 'aria-current="page"' : ""}>${t("adm.messages")}<em>${nNew}</em></a></li>
        <li><a href="#reviews" data-section="reviews" ${section === "reviews" ? 'aria-current="page"' : ""}>${t("adm.reviews")}<em>${nPending}</em></a></li>
      </ul>
    </nav>`;
}
function bindCommon() {
  root.querySelectorAll("[data-section]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); section = a.dataset.section; message = ""; dashboard(); }));
  root.querySelector("[data-refresh]").addEventListener("click", () => { message = ""; enter(); });
  root.querySelector("[data-logout]").addEventListener("click", async () => { await signOut(); message = ""; loginView(); });
}

function msgCard(m) {
  const reply = `mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.service || t("form.subject")))}`;
  return `
  <article class="admin-card glass" data-id="${esc(m.id)}" data-status="${MSG_CLASS[m.status]}">
    <header class="admin-card-head">
      <div>
        <p class="admin-status s-${MSG_CLASS[m.status]}">${t(MSG_LABEL[m.status])}</p>
        <h3 dir="auto">${esc(m.name)}${m.service ? ` <small dir="auto">· ${esc(m.service)}</small>` : ""}</h3>
        <p class="admin-meta"><a href="${esc(reply)}" dir="ltr">${esc(m.email)}</a> · <time datetime="${esc(m.created_at)}">${fmtDate(m.created_at)}</time></p>
      </div>
      <div class="admin-actions">
        <a class="btn btn-primary btn-sm" href="${esc(reply)}" data-act="reply"><span class="btn-label">${t("adm.reply")}</span></a>
        ${m.status === "new" ? `<button class="btn btn-glass btn-sm" data-act="read"><span class="btn-label">${t("adm.markRead")}</span></button>`
                             : `<button class="btn btn-glass btn-sm" data-act="new"><span class="btn-label">${t("adm.markNew")}</span></button>`}
        ${m.status !== "archived" ? `<button class="btn btn-glass btn-sm" data-act="archived"><span class="btn-label">${t("adm.archive")}</span></button>` : ""}
        <button class="btn btn-ghost btn-sm" data-act="delete"><span class="btn-label">${t("adm.delete")}</span></button>
      </div>
    </header>
    <p class="admin-msg-body" dir="auto" ${m.lang ? `lang="${esc(m.lang)}"` : ""}>${esc(m.body)}</p>
  </article>`;
}

function messagesView() {
  const c = { new: 0, read: 0, archived: 0, all: msgs.length };
  msgs.forEach((m) => c[m.status]++);
  const list = msgFilter === "all" ? msgs : msgs.filter((m) => m.status === msgFilter);
  shell(`
    ${sectionTabs()}
    <div class="admin-toolbar">
      <div class="cat-tabs glass" role="tablist">
        <ul role="list">${["new", "read", "archived", "all"].map((f) => `
          <li><a href="#${f}" role="tab" data-mfilter="${f}" ${f === msgFilter ? 'aria-current="page" aria-selected="true"' : 'aria-selected="false"'}>${t(f === "all" ? "adm.all" : MSG_LABEL[f])}<em>${c[f]}</em></a></li>`).join("")}</ul>
      </div>
      <div class="admin-toolbar-actions">
        <button class="btn btn-glass btn-sm" data-refresh><span class="btn-label">${t("adm.refresh")}</span></button>
        <button class="btn btn-ghost btn-sm" data-logout><span class="btn-label">${t("adm.logout")}</span></button>
      </div>
    </div>
    <div class="admin-list">${list.length ? list.map(msgCard).join("") : `<p class="admin-empty">${t("adm.emptyMsg")}</p>`}</div>`);
  bindCommon();
  root.querySelectorAll("[data-mfilter]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); msgFilter = a.dataset.mfilter; message = ""; dashboard(); }));
  root.querySelectorAll(".admin-card").forEach((el) => el.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-act]");
    if (btn) msgAct(el.dataset.id, btn.dataset.act, btn);
  }));
}

async function msgAct(id, action, btn) {
  const m = msgs.find((x) => x.id === id);
  if (action === "reply") {           // let the mailto link open, and mark the message as read
    if (m.status === "new") updateMessage(id, { status: "read" }).then(([u]) => { Object.assign(m, u); dashboard(); }).catch(() => {});
    return;
  }
  btn.disabled = true;
  try {
    if (action === "delete") {
      if (!confirm(t("adm.confirmDeleteMsg"))) { btn.disabled = false; return; }
      await deleteMessage(id);
      msgs = msgs.filter((x) => x.id !== id);
      message = `${m.name}: ${t("adm.delete")} ✓`;
    } else {
      const [u] = await updateMessage(id, { status: action });
      Object.assign(m, u);
      message = `${m.name}: ${t(MSG_LABEL[u.status])}`;
    }
  } catch (e) {
    if (e.status === 401) { session.clear(); return loginView(); }
    message = t("adm.failed", { msg: e.message });
  }
  dashboard();
}

function dashboard() {
  if (section === "messages") return messagesView();
  const c = counts();
  const list = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  shell(`
    ${sectionTabs()}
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

  bindCommon();
  root.querySelectorAll("[data-filter]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); filter = a.dataset.filter; message = ""; dashboard(); }));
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
        let v = f.value.trim();
        if (k === "rating") v = Math.max(0, Math.min(5, Math.round(Number(v) || 0)));
        else if (k === "service" || k.startsWith("text_")) v = v || null;
        if (String(v ?? "") !== String(r[k] ?? "")) patch[k] = v;
      });
      if (Object.keys(patch).length) {
        const [updated] = await updateReview(id, patch);
        Object.assign(r, updated);
      }
      message = t("adm.saved");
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
document.addEventListener("langchange", () => (session.get() && (rows.length || msgs.length) ? dashboard() : start()));
start();
