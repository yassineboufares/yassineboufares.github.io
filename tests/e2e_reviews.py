"""
End-to-end browser test of languages + reviews + admin, against an in-memory
mock of the Supabase endpoints the site uses (REST, Auth, Edge Functions).
Run: npm start  (in another terminal), then  python3 tests/e2e_reviews.py
"""
import json, re, sys, time, uuid
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright

BASE = "http://localhost:5173/"
SB = "https://mock-project.supabase.co"
R = []
def ok(name, cond, extra=""):
    R.append(cond); print(("PASS " if cond else "FAIL ") + " " + name + (f"  — {extra}" if extra else ""))

PUBLIC = ["id","created_at","name","company","rating","service","original_text","original_lang","text_ar","text_fr","text_en","translation_status"]
db = [
  dict(id=str(uuid.uuid4()), created_at="2026-11-20T10:00:00Z", name="Sara M.", company="Clinique Atlas", rating=4.5, service="Medical & Health Content",
       original_text="Excellent montage, très professionnel et rapide. Je recommande !", original_lang="fr",
       text_fr="Excellent montage, très professionnel et rapide. Je recommande !", text_en="Excellent editing, very professional and fast. I recommend him!",
       text_ar="مونتاج ممتاز، احترافي جدًا وسريع. أنصح به!", translation_status="done", status="approved"),
  dict(id=str(uuid.uuid4()), created_at="2026-12-01T09:00:00Z", name="محمد", company=None, rating=5, service=None,
       original_text="عمل رائع ومونتاج احترافي جدا، شكرا لك يا ياسين", original_lang="ar", text_ar="عمل رائع ومونتاج احترافي جدا، شكرا لك يا ياسين",
       text_fr=None, text_en=None, translation_status="failed", status="approved"),
  dict(id=str(uuid.uuid4()), created_at="2026-12-05T09:00:00Z", name="Pending Person", company=None, rating=1, service=None,
       original_text="This one is still waiting for moderation.", original_lang="en", text_en="This one is still waiting for moderation.",
       text_fr=None, text_ar=None, translation_status="pending", status="pending"),
]
ADMIN_TOKEN = "admin-access-token"
submissions = {"count": 0}

def handle(route):
    req = route.request
    u = urlparse(req.url); q = parse_qs(u.query); m = req.method
    auth = req.headers.get("authorization", "")
    is_admin = auth == f"Bearer {ADMIN_TOKEN}"
    if u.path == "/auth/v1/token":
        body = json.loads(req.post_data or "{}")
        if q.get("grant_type") == ["password"] and body.get("email") == "admin@example.com" and body.get("password") == "correct-horse":
            return route.fulfill(json={"access_token": ADMIN_TOKEN, "refresh_token": "r", "expires_in": 3600, "user": {"email": "admin@example.com"}})
        return route.fulfill(status=400, json={"error": "invalid_grant"})
    if u.path == "/auth/v1/logout": return route.fulfill(status=204, body="")
    if u.path == "/rest/v1/rpc/is_admin": return route.fulfill(json=is_admin)
    if u.path == "/rest/v1/reviews":
        if m == "GET":
            if is_admin: rows = db
            else:
                rows = [ {k: r[k] for k in PUBLIC} for r in db if r["status"] == "approved"]
            rows = sorted(rows, key=lambda r: r["created_at"], reverse=True)
            return route.fulfill(json=rows)
        idm = re.match(r"eq\.(.+)", q.get("id", [""])[0])
        if not is_admin: return route.fulfill(status=401, json={"message": "permission denied"})
        row = next((r for r in db if idm and r["id"] == idm.group(1)), None)
        if m == "PATCH":
            row.update(json.loads(req.post_data)); return route.fulfill(json=[row])
        if m == "DELETE":
            db.remove(row); return route.fulfill(status=204, body="")
    if u.path == "/functions/v1/submit-review":
        body = json.loads(req.post_data)
        if "RATELIMIT" in body["text"]: return route.fulfill(status=429, json={"error": "rate_limited"})
        submissions["count"] += 1
        row = dict(id=str(uuid.uuid4()), created_at="2026-12-10T12:00:00Z", name=body["name"], company=body.get("company") or None,
                   rating=body["rating"], service=body.get("service") or None, original_text=body["text"], original_lang="en",
                   text_en=body["text"], text_fr="[fr] " + body["text"], text_ar="[ar] " + body["text"], translation_status="done", status="pending")
        db.append(row)
        return route.fulfill(status=201, json={"ok": True, "id": row["id"], "status": "pending"})
    if u.path == "/functions/v1/translate-review":
        if not is_admin: return route.fulfill(status=403, json={"error": "forbidden"})
        body = json.loads(req.post_data); row = next(r for r in db if r["id"] == body["id"])
        row.update(text_fr="Travail superbe et montage très professionnel, merci Yassine", text_en="Great work and very professional editing, thank you Yassine", translation_status="done")
        return route.fulfill(json={"ok": True, **{k: row[k] for k in ("original_lang","text_ar","text_fr","text_en","translation_status")}})
    return route.fulfill(status=404, body="mock: unknown " + u.path)

TEST_CONFIG = f'export const config = {{ supabaseUrl: "{SB}", supabaseAnonKey: "public-anon-key" }};'

def context(b, vp, lang=None):
    ctx = b.new_context(viewport=vp)
    ctx.route(f"{SB}/**", handle)
    ctx.route("**/data/config.js", lambda r: r.fulfill(body=TEST_CONFIG, content_type="text/javascript"))
    ctx.route(re.compile(r"https://(i\.ytimg\.com|vimeo\.com|player\.vimeo\.com|www\.instagram\.com|www\.youtube-nocookie\.com)/.*"), lambda r: r.fulfill(status=204, body=""))
    if lang: ctx.add_init_script(f"if(!sessionStorage.getItem('seeded')){{localStorage.setItem('yb-lang','{lang}');sessionStorage.setItem('seeded','1')}}")
    return ctx

with sync_playwright() as p:
    b = p.chromium.launch()
    errors = []
    ctx = context(b, {"width": 1440, "height": 900}, "en"); pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append(str(e) + " @ " + (e.stack or "")[:400]))
    pg.goto(BASE); pg.wait_for_timeout(1500)

    # ── 1. Language switching & RTL ─────────────────────────
    n_sections = pg.locator("main section").count(); n_cards = pg.locator(".category-card").count()
    pg.locator("#services").scroll_into_view_if_needed(); pg.wait_for_timeout(600)
    y_before = pg.evaluate("document.getElementById('services').getBoundingClientRect().top")
    pg.locator('.lang-header [data-lang="fr"]').dispatch_event("click"); pg.wait_for_timeout(500)  # real click, no auto-scroll
    ok("FR: html lang=fr dir=ltr", pg.evaluate("[document.documentElement.lang, document.documentElement.dir]") == ["fr", "ltr"])
    ok("FR: nav translated", pg.locator('.main-nav [data-nav="experience"]').inner_text() == "Parcours")
    ok("FR: services heading translated", "Ce que je peux créer" in pg.locator("#services h2").inner_text())
    y_after = pg.evaluate("document.getElementById('services').getBoundingClientRect().top")
    ok("switch keeps reading position (same section in view)", abs(y_after - y_before) < 40, f"{y_before:.0f}px → {y_after:.0f}px")
    ok("switch keeps all content", pg.locator("main section").count() == n_sections and pg.locator(".category-card").count() == n_cards)
    pg.locator('.lang-header [data-lang="ar"]').click(); pg.wait_for_timeout(500)
    ok("AR: html lang=ar dir=rtl", pg.evaluate("[document.documentElement.lang, document.documentElement.dir]") == ["ar", "rtl"])
    ok("AR: nav translated", pg.locator('.main-nav [data-nav="about"]').inner_text() == "نبذة")
    ok("AR: Arabic body font applied", "IBM Plex Sans Arabic" in pg.evaluate("getComputedStyle(document.body).fontFamily"))
    ok("AR: contact form labels translated", pg.locator('label[for="f-name"]').inner_text() == "اسمك")
    ok("AR: footer translated", "جميع الفيديوهات" in pg.locator(".footer-bottom").inner_text())
    untranslated = pg.evaluate("""() => { const bad = []; const known = ['Yassine','Boufares','YB','REC','FPS','MOTION','Instagram','Vimeo','YouTube','WhatsApp','Premiere','After','Effects','Blender','DaVinci','Resolve','Claude','ChatGPT','Udemy','Coursera','LinkedIn','Learning','Easyeno','Academy','International','Oranuss','Hueman','Medical','Qumrah','Production','Clinique','Atlas','Sara','EN','FR','A','B','Excellent','montage','Reel','PREVIEW','Pending','Person'];
      const w = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
      let n; while ((n = w.nextNode())) { const el = n.parentElement; if (!el || el.closest('[aria-hidden="true"],[dir="ltr"],.review-text,.review-name,.review-company,script,style,noscript,.hp')) continue;
        const words = (n.textContent.match(/[A-Za-z]{3,}/g) || []).filter(x => !known.some(k => k.toLowerCase() === x.toLowerCase())); if (words.length) bad.push(words.join(' ')); }
      return [...new Set(bad)].slice(0, 12); }""")
    ok("AR: no stray English UI text in main content", len(untranslated) == 0, str(untranslated))
    pg.reload(); pg.wait_for_timeout(1200)
    ok("language persists after reload", pg.evaluate("document.documentElement.lang") == "ar")
    pg.goto(BASE + "portfolio/youtube/"); pg.wait_for_timeout(800)
    ok("language persists across pages (category page in AR)", pg.evaluate("document.documentElement.dir") == "rtl" and "مونتاج يوتيوب" in pg.locator("h1").inner_text())
    eb = len(errors)
    pg.locator('.lang-header [data-lang="en"]').dispatch_event("click"); pg.wait_for_timeout(400)
    if len(errors) > eb: print("   [debug] error during category EN switch:", errors[eb][:300])
    ok("category page switches in place", "YouTube Editing" in pg.locator("h1").inner_text() and pg.locator(".video-card").count() == 8)
    pg.goto(BASE); pg.wait_for_timeout(1200)

    # ── 2. Public reviews ───────────────────────────────────
    pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(700)
    ok("only approved reviews shown (2)", pg.locator(".review-card").count() == 2)
    ok("pending review hidden", "Pending Person" not in pg.locator("#testimonials").inner_text())
    ok("average rating 4.8 (= (4.5 + 5) / 2, rounded)", pg.locator(".rev-avg-num").inner_text() == "4.8", pg.locator(".rev-avg-num").inner_text())
    ok("total count shown", "2 approved reviews" in pg.locator(".rev-count").inner_text())
    ok("existing testimonials preserved", pg.locator(".testimonial").count() == 2)
    sara = pg.locator('.review-card:has-text("Sara M.")')
    ok("EN visitor sees English translation of FR review", "Excellent editing, very professional" in sara.locator(".review-text").inner_text())
    ok("'Translated from French' label", "Translated from French" in sara.inner_text())
    sara.locator("[data-toggle]").click(); pg.wait_for_timeout(200)
    ok("'Show original' reveals exact original", pg.locator('.review-card:has-text("Sara M.") .review-text').inner_text().strip() == "Excellent montage, très professionnel et rapide. Je recommande !")
    ar_card = pg.locator('.review-card:has-text("محمد")')
    ok("failed translation falls back to original (never empty)", "عمل رائع" in ar_card.locator(".review-text").inner_text())
    ok("half-star rendering (4.5 → 90% fill)", "90%" in sara.locator(".stars").get_attribute("style"))
    ok("submission date shown", sara.locator("time").inner_text() == "20 November 2026")

    # ── 3. Submit without login ─────────────────────────────
    pg.locator(".rev-open").click()
    pg.locator('#review-form button[type="submit"]').click(); pg.wait_for_timeout(200)
    ok("empty form shows validation error", pg.locator("#r-error").is_visible())
    pg.fill("#r-name", "Karim B."); pg.fill("#r-company", "Studio K")
    pg.locator("#r-rating").focus()
    for _ in range(9): pg.keyboard.press("ArrowRight")
    ok("keyboard half-star rating = 4.5", pg.locator("#r-rating").get_attribute("aria-valuenow") == "4.5")
    pg.locator('.star-hits i[data-v="4"]').click()
    ok("click sets rating 4", pg.locator("#r-rating").get_attribute("aria-valuenow") == "4")
    pg.select_option("#r-service", "2D Motion Graphics")
    pg.fill("#r-text", "See www.spam.example for deals")
    pg.locator('#review-form button[type="submit"]').click(); pg.wait_for_timeout(200)
    ok("links blocked client-side", "remove links" in pg.locator("#r-error").inner_text())
    pg.fill("#r-text", "Clear communication and a beautiful 2D animation for our launch.")
    pg.wait_for_timeout(3100)  # human-speed form fill (anti-bot timing)
    pg.locator('#review-form button[type="submit"]').click(); pg.wait_for_timeout(700)
    ok("submission succeeds without login", pg.locator(".rev-success").is_visible() and submissions["count"] == 1)
    ok("new review stored as pending", db[-1]["status"] == "pending" and db[-1]["rating"] == 4)
    pg.reload(); pg.wait_for_timeout(1200); pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    ok("pending submission NOT public", pg.locator(".review-card").count() == 2 and "Karim" not in pg.locator("#testimonials").inner_text())

    # rate-limit message
    pg.locator(".rev-open").click(); pg.fill("#r-name", "Bot"); pg.locator("#r-rating").focus(); pg.keyboard.press("End")
    pg.fill("#r-text", "RATELIMIT test message here"); pg.wait_for_timeout(3100)
    pg.locator('#review-form button[type="submit"]').click(); pg.wait_for_timeout(500)
    ok("rate-limit (429) message shown", "Too many submissions" in pg.locator("#r-error").inner_text())

    # ── 4. Admin moderation ─────────────────────────────────
    ad = ctx.new_page(); ad.on("pageerror", lambda e: errors.append("admin: " + str(e)))
    ad.goto(BASE + "admin/"); ad.wait_for_timeout(600)
    ok("admin page is noindex", ad.locator('meta[name="robots"]').get_attribute("content").startswith("noindex"))
    ok("admin not linked from public site", pg.locator('a[href*="admin"]').count() == 0)
    ad.fill("#a-email", "admin@example.com"); ad.fill("#a-pass", "wrong"); ad.locator("#login button").click(); ad.wait_for_timeout(400)
    ok("wrong password refused", ad.locator(".form-error").is_visible())
    ad.fill("#a-email", "admin@example.com"); ad.fill("#a-pass", "correct-horse"); ad.locator("#login button").click(); ad.wait_for_timeout(600)
    ok("admin sees pending list (2)", ad.locator(".admin-card").count() == 2, str(ad.locator(".admin-card").count()))
    ok("original + translations visible", ad.locator('.admin-card:has-text("Karim") textarea').count() == 3)
    ad.locator('.admin-card:has-text("Karim") [data-act="approve"]').click(); ad.wait_for_timeout(400)
    ad.locator('.admin-card:has-text("Pending Person") [data-act="reject"]').click(); ad.wait_for_timeout(400)
    ok("approve + reject applied", next(r for r in db if r["name"] == "Karim B.")["status"] == "approved" and next(r for r in db if r["name"] == "Pending Person")["status"] == "rejected")
    ad.locator('[data-filter="approved"]').click(); ad.wait_for_timeout(300)
    card = ad.locator('.admin-card:has-text("Sara M.")')
    card.locator('textarea[data-f="text_en"]').fill("Outstanding editing — very professional and quick. Highly recommended!")
    card.locator('[data-act="save"]').click(); ad.wait_for_timeout(400)
    ok("manual translation edit saved", next(r for r in db if r["name"] == "Sara M.")["text_en"].startswith("Outstanding") and next(r for r in db if r["name"] == "Sara M.")["translation_status"] == "manual")
    ad.locator('.admin-card:has-text("محمد") [data-act="retranslate"]').click(); ad.wait_for_timeout(400)
    ok("re-translate fills missing translations", (next(r for r in db if r["name"] == "محمد")["text_en"] or "").startswith("Great work"))

    pg.reload(); pg.wait_for_timeout(1200); pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(500)
    ok("approved review now public (3)", pg.locator(".review-card").count() == 3)
    ok("rejected review stays hidden", "Pending Person" not in pg.locator("#testimonials").inner_text())
    ok("average recalculated = 4.5 ((4.5+5+4)/3)", pg.locator(".rev-avg-num").inner_text() == "4.5", pg.locator(".rev-avg-num").inner_text())
    ok("edited translation shown publicly", "Outstanding editing" in pg.locator("#testimonials").inner_text())
    ok("re-translated review now shows EN", "Great work and very professional" in pg.locator("#testimonials").inner_text())
    errs_before = len(errors)
    pg.locator('.lang-header [data-lang="fr"]').dispatch_event("click"); pg.wait_for_timeout(500)
    if len(errors) > errs_before: print("   [debug] error during FR switch:", errors[errs_before][:200])
    print("   [debug] lang:", pg.evaluate("document.documentElement.lang"), "| card:", pg.locator('.review-card:has-text("Sara M.")').inner_text()[:160].replace("\n"," / "))
    ok("FR visitor sees French original of FR review (no 'translated' label)", "Excellent montage" in pg.locator('.review-card:has-text("Sara M.")').inner_text() and "Traduit" not in pg.locator('.review-card:has-text("Sara M.")').inner_text())
    ok("FR visitor sees French translation of EN review", "[fr] Clear communication" in pg.locator("#testimonials").inner_text())
    ok("FR summary text translated", "avis approuvés" in pg.locator(".rev-count").inner_text())
    ad.on("dialog", lambda d: d.accept())
    ad.locator('[data-filter="rejected"]').click(); ad.wait_for_timeout(300)
    ad.locator('.admin-card:has-text("Pending Person") [data-act="delete"]').click(); ad.wait_for_timeout(400)
    ok("delete removes review", not any(r["name"] == "Pending Person" for r in db))
    ok("no JS errors", not errors, str(errors[:3]))
    ctx.close()

    # ── 5. Mobile, all languages ────────────────────────────
    for lg in ("en", "fr", "ar"):
        c = context(b, {"width": 375, "height": 812}, lg); m = c.new_page()
        for path in ("", "portfolio/reels/", "portfolio/motion-graphics/", "portfolio/youtube/", "admin/"):
            m.goto(BASE + path); m.wait_for_timeout(700)
            sw = m.evaluate("document.documentElement.scrollWidth")
            if sw > 375: ok(f"mobile {lg} /{path} no horizontal overflow", False, str(sw))
        ok(f"mobile {lg}: no horizontal overflow on 5 pages", True)
        m.goto(BASE); m.wait_for_timeout(800)
        m.locator(".menu-toggle").click(); m.wait_for_timeout(200)
        ok(f"mobile {lg}: language switcher in menu", m.locator('.lang-mobile [data-lang]').count() == 3)
        c.close()
    b.close()

print(f"\n{sum(R)} passed, {len(R) - sum(R)} failed")
sys.exit(0 if all(R) else 1)
