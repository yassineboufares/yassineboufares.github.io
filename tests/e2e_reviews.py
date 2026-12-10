"""
End-to-end browser test: navigation, services → HUMAI order, Motion Craft removal,
languages, and the public review system against a REAL Postgres database
(supabase/migrations applied) behind a local Supabase-compatible HTTP bridge.

  1. Postgres with tests/sql/00_supabase_stub.sql + the migration (database "live")
  2. node /path/to/bridge.mjs        (serves the Supabase REST/Auth paths on :54321)
  3. npm start                       (site on :5173)
  4. python3 tests/e2e_reviews.py
"""
import json, re, subprocess, sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:5173/"
SB = "http://localhost:54321"
R = []
def ok(name, cond, extra=""):
    R.append(bool(cond)); print(("PASS " if cond else "FAIL ") + " " + name + (f"  — {extra}" if extra else ""))
def sql(q):
    return subprocess.run(["psql", "-h", "/tmp/pgsock", "-p", "5433", "-U", "postgres", "-d", "live", "-At", "-c", q], capture_output=True, text=True).stdout.strip()

CONFIG = f'export const config = {{ supabaseUrl: "{SB}", supabaseAnonKey: "public-anon-key" }};'
def context(b, vp, lang="en", configured=True):
    ctx = b.new_context(viewport=vp)
    if configured: ctx.route("**/data/config.js", lambda r: r.fulfill(body=CONFIG, content_type="text/javascript"))
    ctx.route(re.compile(r"https://(i\.ytimg\.com|vimeo\.com|player\.vimeo\.com|www\.instagram\.com|www\.youtube-nocookie\.com)/.*"), lambda r: r.fulfill(status=204, body=""))
    ctx.add_init_script(f"if(!sessionStorage.getItem('seeded')){{localStorage.setItem('yb-lang','{lang}');sessionStorage.setItem('seeded','1')}}")
    return ctx
def open_form_and_fill(pg, name, country, stars, text):
    pg.locator(".rev-open").click()
    pg.fill("#r-name", name); pg.fill("#r-country", country)
    pg.locator(f'.star-hits i[data-v="{stars}"]').click()
    pg.fill("#r-text", text)
    pg.wait_for_timeout(3200)  # a human takes > 3 s (anti-bot timing check)
    pg.locator('#review-form button[type="submit"]').click(); pg.wait_for_timeout(900)

with sync_playwright() as p:
    b = p.chromium.launch()
    errors = []
    ctx = context(b, {"width": 1440, "height": 900}); pg = ctx.new_page()
    pg.on("pageerror", lambda e: errors.append(str(e)))
    pg.on("console", lambda m: errors.append(m.text) if m.type == "error" and "Failed to load resource" not in m.text else None)
    pg.goto(BASE); pg.wait_for_timeout(1500)

    # ── Structure ───────────────────────────────────────────
    order = pg.evaluate("[...document.querySelectorAll('main > section')].map(s => s.id)")
    ok("services is the first section after the hero", order[:2] == ["hero", "services"], str(order))
    ok("HUMAI comes after services and the portfolio", order.index("humai") > order.index("services") and order.index("humai") > order.index("work"))
    ok("Motion Craft removed (no section, tiles or text)", pg.locator(".craft, .craft-tile, .demo").count() == 0 and "Motion craft" not in pg.locator("main").inner_text())
    css = open("assets/css/styles.css").read(); js = open("assets/js/home.js").read() + open("assets/js/i18n.js").read()
    ok("Motion Craft code removed (CSS/JS/strings)", "craft" not in css and "demo-" not in css and "craft" not in js)
    ok("6 current services shown", pg.locator("#services .service-card").count() == 6)
    svc_text = pg.locator("#services").inner_text()
    ok("services shown as available now", "Taking projects now" in svc_text)
    ok("no AI offer inside current services", not re.search(r"\bAI\b|artificial", svc_text, re.I))
    for w in ["YouTube Video Editing", "Short-form Video & Reels", "2D Motion Graphics", "Promotional & Advertising Videos", "Educational & Informative Videos", "Personal Brands, Medical & Business"]:
        if w not in svc_text: ok(f"service listed: {w}", False)
    ok("all six services listed by name", True)
    hum = pg.locator("#humai").inner_text()
    ok("HUMAI headline", "Human Creativity. AI-Powered Possibilities." in hum)
    ok("COMING SOON — 2027 status", "COMING SOON — 2027" in hum.upper())
    ok("HUMAI items marked Planned (4)", pg.locator("#humai .humai-items em").count() == 4)
    ok("HUMAI has no booking/contact button (not an active service)", pg.locator("#humai .btn, #humai a[href^='mailto'], #humai a[href*='wa.me']").count() == 0)
    ok("HUMAI says it is not available yet", "not available to book yet" in hum)

    # ── Navigation ──────────────────────────────────────────
    hrefs = pg.evaluate("[...document.querySelectorAll('.main-nav a')].map(a => a.getAttribute('href'))")
    missing = [h for h in hrefs if not pg.evaluate(f"!!document.querySelector('{h}')")]
    ok(f"all {len(hrefs)} nav links point to sections", not missing and len(hrefs) == 7, str(hrefs))
    for h in hrefs:
        pg.locator(f'.main-nav a[href="{h}"]').click(); pg.wait_for_timeout(700)
        top = pg.evaluate(f"document.querySelector('{h}').getBoundingClientRect().top")
        if not (-5 < top < 300): ok(f"nav {h} scrolls to section", False, f"top={top:.0f}")  # last section can't reach the very top
    ok("each nav link scrolls to its section", True)
    proof = pg.evaluate("[...document.querySelectorAll('.service-proof')].map(a => a.getAttribute('href'))")
    ok("service evidence links valid", all(h in ("#work", "#featured") or h.startswith("portfolio/") for h in proof), str(proof))
    pg.goto(BASE + "portfolio/motion-graphics/"); pg.wait_for_timeout(800)
    ok("motion graphics projects kept (7) and discipline strip removed", pg.locator(".video-card").count() == 7 and pg.locator(".discipline-strip").count() == 0)
    pg.goto(BASE); pg.wait_for_timeout(1200)

    # ── Reviews: empty, honest state ────────────────────────
    pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(900)
    ok("database starts empty — no fake reviews", sql("select count(*) from public.reviews") == "0" and pg.locator(".review-card").count() == 0)
    ok("empty state invites the first review", "No reviews published yet" in pg.locator(".rev-count").inner_text())

    # ── Submit without login (real DB) ──────────────────────
    pg.locator(".rev-open").click(); pg.locator('#review-form button[type="submit"]').click(); pg.wait_for_timeout(200)
    ok("required-field validation", pg.locator("#r-error").is_visible())
    pg.locator(".rev-cancel").click()
    open_form_and_fill(pg, "Sara M.", "Maroc", 5, "Excellent montage, très professionnel et rapide. Je recommande !")
    ok("submission succeeds & is published", "has been published" in pg.locator(".rev-success").inner_text())
    ok("stored in the database", sql("select count(*) from public.reviews where name='Sara M.' and status='approved'") == "1")
    ok("shown immediately", pg.locator(".review-card").count() == 1)
    pg.reload(); pg.wait_for_timeout(1500); pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(900)
    ok("persists after refresh", pg.locator('.review-card:has-text("Sara M.")').count() == 1)
    ok("country + date shown", "Maroc" in pg.locator(".review-card").inner_text() and pg.locator(".review-card time").count() == 1)
    ok("foreign-language review has free Translate link", "translate.google.com" in (pg.locator(".review-card a.link-btn").get_attribute("href") or ""))

    open_form_and_fill(pg, "Karim", "", 4, "Clear communication and beautiful 2D animation for our launch.")
    ok("second review published", pg.locator(".review-card").count() == 2)
    ok("average 4.5 = (5 + 4) / 2", pg.locator(".rev-avg-num").inner_text() == "4.5", pg.locator(".rev-avg-num").inner_text())
    ok("count: 2 reviews", "2 reviews" in pg.locator(".rev-count").inner_text())
    db_avg = sql("select round(avg(rating),1) from public.reviews where status='approved'")
    ok("average matches the database", db_avg == "4.5", db_avg)

    pg.reload(); pg.wait_for_timeout(1500); pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(700)
    open_form_and_fill(pg, "محمد", "المغرب", 3, "عمل جيد ومونتاج نظيف، شكرا لك على الاحترافية")
    ok("third review from same visitor accepted (limit 3/hour)", pg.locator(".review-card").count() == 3)
    ok("average 4.0 = (5 + 4 + 3) / 3", pg.locator(".rev-avg-num").inner_text() == "4.0")
    pg.reload(); pg.wait_for_timeout(1500); pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(700)
    open_form_and_fill(pg, "Spammer", "", 1, "Fourth review within the same hour from me")
    ok("4th review in an hour is rate-limited (message shown)", "Too many submissions" in pg.locator("#r-error").inner_text())
    ok("rate-limited review not stored", sql("select count(*) from public.reviews where name='Spammer'") == "0")

    # ── Security: visitors cannot edit / delete ─────────────
    rid = sql("select id from public.reviews where name='Karim'")
    r1 = pg.evaluate(f"""fetch('{SB}/rest/v1/reviews?id=eq.{rid}', {{method:'PATCH', headers:{{apikey:'public-anon-key','Content-Type':'application/json'}}, body: JSON.stringify({{rating:1}})}}).then(r=>r.status)""")
    r2 = pg.evaluate(f"""fetch('{SB}/rest/v1/reviews?id=eq.{rid}', {{method:'DELETE', headers:{{apikey:'public-anon-key'}}}}).then(r=>r.status)""")
    r3 = pg.evaluate(f"""fetch('{SB}/rest/v1/reviews', {{method:'POST', headers:{{apikey:'public-anon-key','Content-Type':'application/json','x-test-ip':'8.8.4.4'}}, body: JSON.stringify({{name:'Fake',rating:5,body:'trying to publish a hidden status',form_ms:9000,status:'approved'}})}}).then(r=>r.status)""")
    ok("visitor PATCH refused", r1 in (401, 403), str(r1))
    ok("visitor DELETE refused", r2 in (401, 403), str(r2))
    ok("visitor cannot set status/columns", r3 in (401, 403), str(r3))
    ok("database unchanged by those attempts", sql(f"select rating from public.reviews where id='{rid}'") == "4" and sql("select count(*) from public.reviews") == "3")
    r4 = pg.evaluate(f"""fetch('{SB}/rest/v1/reviews?select=ip_hash', {{headers:{{apikey:'public-anon-key'}}}}).then(r=>r.status)""")
    ok("visitor cannot read IP hashes", r4 in (401, 403), str(r4))

    # ── Admin: manual translation, hide, delete ────────────
    ad = ctx.new_page(); ad.on("pageerror", lambda e: errors.append("admin: " + str(e)))
    ad.goto(BASE + "admin/"); ad.wait_for_timeout(600)
    ad.fill("#a-email", "admin@example.com"); ad.fill("#a-pass", "correct-horse"); ad.locator("#login button").click(); ad.wait_for_timeout(800)
    ad.locator('[data-filter="approved"]').click(); ad.wait_for_timeout(300)
    ok("admin sees the 3 reviews", ad.locator(".admin-card").count() == 3)
    c = ad.locator('.admin-card:has-text("Sara M.")')
    c.locator('textarea[data-f="text_en"]').fill("Excellent editing, very professional and fast. I recommend him!")
    c.locator('[data-act="save"]').click(); ad.wait_for_timeout(500)
    ok("manual translation saved", sql("select text_en from public.reviews where name='Sara M.'").startswith("Excellent editing"))
    ad.locator('.admin-card:has-text("Karim") [data-act="reject"]').click(); ad.wait_for_timeout(500)
    ok("admin hide works", sql("select status from public.reviews where name='Karim'") == "rejected")
    pg.reload(); pg.wait_for_timeout(1500); pg.locator("#testimonials").scroll_into_view_if_needed(); pg.wait_for_timeout(700)
    ok("hidden review disappears publicly", pg.locator(".review-card").count() == 2 and "Karim" not in pg.locator("#testimonials").inner_text())
    ok("average recalculated 4.0 = (5 + 3) / 2", pg.locator(".rev-avg-num").inner_text() == "4.0")
    sara = pg.locator('.review-card:has-text("Sara M.")')
    ok("EN visitor sees manual translation + 'Translated from French'", "Excellent editing" in sara.inner_text() and "Translated from French" in sara.inner_text())
    sara.locator("[data-toggle]").click(); pg.wait_for_timeout(200)
    ok("'Show original' works", "Excellent montage" in pg.locator('.review-card:has-text("Sara M.")').inner_text())
    ad.on("dialog", lambda d: d.accept())
    ad.locator('[data-filter="rejected"]').click(); ad.wait_for_timeout(300)
    ad.locator('.admin-card:has-text("Karim") [data-act="delete"]').click(); ad.wait_for_timeout(500)
    ok("admin delete works", sql("select count(*) from public.reviews where name='Karim'") == "0")

    # ── Languages ──────────────────────────────────────────
    pg.locator('.lang-header [data-lang="ar"]').dispatch_event("click"); pg.wait_for_timeout(600)
    ok("AR: RTL + HUMAI status translated", pg.evaluate("document.documentElement.dir") == "rtl" and "قريبًا — 2027" in pg.locator("#humai").inner_text())
    ok("AR: services translated", "مونتاج فيديوهات يوتيوب" in pg.locator("#services").inner_text())
    ok("AR: Arabic review shown as written, no translate link needed", "عمل جيد" in pg.locator('.review-card:has-text("محمد")').inner_text())
    pg.locator('.lang-header [data-lang="fr"]').dispatch_event("click"); pg.wait_for_timeout(600)
    ok("FR: French original shown without 'translated' label", "Excellent montage" in pg.locator('.review-card:has-text("Sara M.")').inner_text() and "Traduit" not in pg.locator('.review-card:has-text("Sara M.")').inner_text())
    ok("FR: HUMAI + services translated", "Bientôt — 2027".upper() in pg.locator("#humai").inner_text().upper() and "Montage vidéo YouTube" in pg.locator("#services").inner_text())
    ok("no console errors", not errors, str(errors[:3]))
    ctx.close()

    # ── Not-configured state stays honest ───────────────────
    c2 = context(b, {"width": 1280, "height": 800}, configured=False); q = c2.new_page(); q.goto(BASE); q.wait_for_timeout(1000)
    ok("unconfigured: no fake rating shown", q.locator(".review-card").count() == 0 and q.locator(".rev-avg-num").inner_text() == "—")
    c2.close()

    # ── Mobile, 3 languages, all pages ─────────────────────
    for lg in ("en", "fr", "ar"):
        c3 = context(b, {"width": 375, "height": 812}, lg); m = c3.new_page()
        bad = []
        for path in ("", "portfolio/reels/", "portfolio/motion-graphics/", "portfolio/youtube/", "admin/"):
            m.goto(BASE + path); m.wait_for_timeout(700)
            sw = m.evaluate("document.documentElement.scrollWidth")
            if sw > 375: bad.append(f"/{path}:{sw}")
        ok(f"mobile {lg}: no horizontal overflow on 5 pages", not bad, str(bad))
        c3.close()
    for w in (1024, 1180):
        c4 = context(b, {"width": w, "height": 800}); m = c4.new_page(); m.goto(BASE); m.wait_for_timeout(700)
        ok(f"{w}px: header fits (no overflow)", m.evaluate("document.documentElement.scrollWidth") <= w and m.evaluate("(()=>{const h=document.querySelector('.header-inner');return h.scrollWidth<=h.clientWidth+1})()"))
        c4.close()
    b.close()

print(f"\n{sum(R)} passed, {len(R) - sum(R)} failed")
sys.exit(0 if all(R) else 1)
