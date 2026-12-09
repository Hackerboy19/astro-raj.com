from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:3100"
results = []
def check(name, fn):
    try:
        fn(); results.append(("PASS", name, ""))
    except Exception as e:
        results.append(("FAIL", name, str(e).splitlines()[0][:200]))

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])

    d = b.new_page(viewport={"width": 1440, "height": 900})
    d.goto(BASE + "/", wait_until="load")

    def dropdown():
        d.hover("nav[aria-label=Main] >> text=Services")
        expect(d.locator("nav[aria-label=Main] >> a[href='/services/vastu-consultancy']")).to_be_visible(timeout=3000)
        d.click("nav[aria-label=Main] >> a[href='/services/vastu-consultancy']")
        d.wait_for_url("**/services/vastu-consultancy")
        expect(d.locator("h1")).to_contain_text("VASTU", ignore_case=True)
    check("Desktop dropdown opens and navigates", dropdown)

    def active():
        cls = d.locator("nav[aria-label=Main] a[href='/services']").first.get_attribute("class")
        assert "text-terracotta" in cls and "hover:text-terracotta" not in cls, cls
    check("Active nav indicator on section page", active)

    def home_top():
        d.evaluate("window.scrollTo(0, 3000)"); d.wait_for_timeout(300)
        d.click("header a[aria-label*='home']")
        d.wait_for_url(BASE + "/")
        d.wait_for_timeout(400)
        assert d.evaluate("window.scrollY") < 5, "not at top"
    check("Logo/Home opens homepage at top", home_top)

    def sticky():
        d.evaluate("window.scrollTo(0, 800)"); d.wait_for_timeout(500)
        cls = d.locator("header").get_attribute("class")
        assert "backdrop-blur" in cls, cls
        assert d.locator("header").bounding_box()["y"] == 0
    check("Sticky header transition on scroll", sticky)

    def skip_link():
        d.goto(BASE + "/about"); d.keyboard.press("Tab")
        expect(d.locator("a[href='#main']")).to_be_focused()
    check("Skip-to-content link is first focusable", skip_link)

    def newsletter_invalid():
        d.goto(BASE + "/")
        d.fill("#lead-newsletter", "not-an-email"); d.click("form:has(#lead-newsletter) button[type=submit]")
        expect(d.locator("form:has(#lead-newsletter) [role=alert]")).to_contain_text("valid email")
    check("Newsletter validation message", newsletter_invalid)

    def newsletter_stored():
        import hashlib, pathlib
        d.fill("#lead-newsletter", "News.Letter@Example.com"); d.click("form:has(#lead-newsletter) button[type=submit]")
        expect(d.locator("form:has(#lead-newsletter)")).to_contain_text("subscribed", timeout=5000)
        h = hashlib.sha256(b"news.letter@example.com").hexdigest()[:32]
        assert pathlib.Path(f"/tmp/astro-leads/subscribers/{h}.json").exists(), "subscription not stored"
    check("Newsletter sign-up is stored before success is shown", newsletter_stored)

    # Checkout
    def checkout():
        d.goto(BASE + "/payment", wait_until="load")
        expect(d.locator("aside >> text=₹500").first).to_be_visible()
        d.click("text=Tarot card reading")
        d.click("button[aria-label=More]"); d.click("button[aria-label=More]")
        d.wait_for_timeout(900)
        expect(d.locator("aside .font-display.text-5xl")).to_have_text("₹1,500")
        d.click("text=Other amount"); d.click("text=Continue")
        expect(d.locator("#amount-err")).to_be_visible()
        d.fill("#amount", "750"); d.click("text=Continue")
        d.click("text=Continue")
        expect(d.locator("#fullName-err")).to_be_visible()
        for k, v in {"fullName": "Test User", "address": "1 Test Road", "city": "Jaipur", "zip": "302019", "state": "Rajasthan", "mobile": "+91 9000000000", "email": "t@example.com"}.items():
            d.fill(f"#{k}", v)
        d.click("text=Continue")
        expect(d.get_by_text("How would you like to pay?")).to_be_visible()
        # No gateway configured: online payment is shown as unavailable and bank transfer is preselected.
        expect(d.locator("button[aria-pressed]:has-text('Online payment')")).to_be_disabled()
        expect(d.get_by_text("Not available yet", exact=True)).to_be_visible()
        expect(d.locator("text=IDBI BANK")).to_be_visible()
        expect(d.locator("text=Available on request").first).to_be_visible()
    check("Checkout: selection, price transition, validation, unconfigured gateway, bank details", checkout)

    def api_guard():
        r = d.request.post(BASE + "/api/orders", data={"itemId": "consultation", "billing": {}})
        assert r.status == 422, r.status
        r = d.request.post(BASE + "/api/payments/webhook", data="{}")
        assert r.status == 501, r.status
    check("Order API validates; webhook refuses when unconfigured (never marks paid)", api_guard)

    def legacy():
        r = d.request.get(BASE + "/vastu-consultant.php", max_redirects=0)
        assert r.status in (301, 308) and r.headers["location"].endswith("/services/vastu-consultancy"), (r.status, r.headers.get("location"))
    check("Legacy .php URL redirects permanently", legacy)

    def seo():
        d.goto(BASE + "/services/career-astrology")
        assert d.title().startswith("Career Astrology Prediction"), d.title()
        assert d.locator("link[rel=canonical]").get_attribute("href").endswith("/services/career-astrology")
        assert d.locator("meta[name=description]").get_attribute("content")
        assert d.locator("script[type='application/ld+json']").count() >= 2
        imgs_no_alt = d.evaluate("[...document.images].filter(i=>!i.hasAttribute('alt')).length")
        assert imgs_no_alt == 0, imgs_no_alt
    check("SEO: source title, canonical, description, JSON-LD, alt attributes", seo)

    # Mobile
    m = b.new_page(viewport={"width": 375, "height": 812}, is_mobile=True, has_touch=True)
    def drawer():
        m.goto(BASE + "/", wait_until="load")
        m.click("button[aria-label='Menu']")
        expect(m.locator("#mobile-drawer")).to_be_visible()
        m.click("#mobile-drawer button[aria-label='Expand Remedies']")
        m.click("#mobile-drawer a[href='/remedies/stress-problem-solutions']")
        m.wait_for_url("**/remedies/stress-problem-solutions")
        expect(m.locator("#mobile-drawer")).to_have_count(0)
    check("Mobile drawer: open, expand, navigate, auto-close", drawer)

    def esc():
        m.click("button[aria-label='Menu']"); m.keyboard.press("Escape")
        expect(m.locator("#mobile-drawer")).to_have_count(0)
    check("Mobile drawer closes on Escape", esc)

    # Reduced motion: content must be visible immediately
    rm = b.new_context(reduced_motion="reduce", viewport={"width": 1366, "height": 768}).new_page()
    def reduced():
        rm.goto(BASE + "/services", wait_until="load")
        ops = rm.evaluate("[...document.querySelectorAll('[data-motion]')].map(e => getComputedStyle(e).opacity + getComputedStyle(e).transform)")
        assert ops and all(o == "1none" for o in ops), set(ops)
        expect(rm.locator("h1")).to_have_text("Services")
    check("Reduced motion: no hidden content, headings render as plain text", reduced)

    b.close()

for r in results:
    print(*r)

# --- brief v2 checks ---
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    d = b.new_page(viewport={"width": 1440, "height": 900})
    r2 = []
    def c2(name, fn):
        try: fn(); r2.append(("PASS", name, ""))
        except Exception as e: r2.append(("FAIL", name, str(e).splitlines()[0][:160]))

    BANNED = ["recover all my losses", "earn Huge profits", "saving me from fixing", "I had won almost all matches", "make enough money", "earning huge profits"]
    def no_claims():
        for r in ["/", "/reviews"]:
            d.goto(BASE + r, wait_until="load"); d.wait_for_timeout(800)
            t = d.locator("body").inner_text()
            hits = [x for x in BANNED if x.lower() in t.lower()]
            assert not hits, (r, hits)
    c2("No profit/loss-recovery/fixing claims published on / or /reviews", no_claims)

    def dedupe():
        d.goto(BASE + "/reviews", wait_until="load")
        q = d.eval_on_selector_all("main blockquote", "e=>e.map(x=>x.innerText.trim())")
        assert len(q) == len(set(q)) and len(q) >= 3, (len(q), len(set(q)))
    c2("Reviews page shows distinct feedback, no duplicates", dedupe)

    def carousel():
        d.goto(BASE + "/", wait_until="load"); d.wait_for_timeout(1200)
        fig = d.locator("figure[aria-label='Customer feedback']")
        fig.scroll_into_view_if_needed(); d.wait_for_timeout(600)
        seen = []
        for _ in range(4):
            seen.append(fig.locator("blockquote").inner_text())
            d.click("button[aria-label='Next feedback']"); d.wait_for_timeout(900)
        assert len(set(seen)) == 4, seen
        assert fig.locator("blockquote").inner_text() == seen[0], "does not wrap to the first quote"
        d.click("button[aria-label='Previous feedback']"); d.wait_for_timeout(900)
        assert fig.locator("blockquote").inner_text() == seen[3]
    c2("Homepage feedback: next/previous cycle through 4 distinct published quotes", carousel)

    def health():
        d.goto(BASE + "/remedies/blood-pressure-problem-solutions", wait_until="load")
        assert "not a substitute for care from a qualified doctor" in d.locator("main").inner_text()
        d.goto(BASE + "/services/health-problem-solutions", wait_until="load")
        assert "not medical advice" in d.locator("main").inner_text()
    c2("Medical notice on remedy and health pages", health)

    def archive():
        d.goto(BASE + "/predictions/fifa-world-cup-2018", wait_until="load")
        assert "Archive page" in d.locator("main").inner_text()
        d.goto(BASE + "/predictions", wait_until="load")
        assert "Past tournaments (archive)" in d.locator("main").inner_text()
        d.goto(BASE + "/", wait_until="load")
        assert "Fifa World Cup 2018" not in d.locator("main").inner_text(), "archive page promoted on homepage"
        assert "Cricket Betting Tips" not in d.locator("main").inner_text(), "betting tips promoted on homepage"
    c2("Archive tournaments marked and not promoted as current; betting tips not promoted", archive)

    def footer():
        d.goto(BASE + "/", wait_until="load")
        f = d.locator("footer").inner_text().lower()
        for s in ["explore", "help", "contact", "services", "free services", "predictions", "remedies", "disclaimer", "privacy policy", "shop", "customer feedback", "newsletter"]:
            assert s in f, s
        hrefs = d.eval_on_selector_all("footer a[href^='/']", "e=>[...new Set(e.map(x=>x.getAttribute('href')))]")
        for h in hrefs:
            assert d.request.get(BASE + h).status == 200, h
    c2("Footer covers every section and all links resolve", footer)

    b.close()
for r in r2: print(*r)

# --- brief v3 checks ---
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    d = b.new_page(viewport={"width": 1440, "height": 900})
    r3 = []
    def c3(name, fn):
        try: fn(); r3.append(("PASS", name, ""))
        except Exception as e: r3.append(("FAIL", name, (str(e) or repr(e)).replace(chr(10)," ")[:160]))

    def portrait():
        # The portrait moved to the About page when the homepage was cut to seven sections.
        d.goto(BASE + "/about", wait_until="load"); d.wait_for_timeout(1500)
        src = d.locator("img[alt*='known as Astro-Raj']").first.get_attribute("src")
        assert "astrologer-rajesh-agarwal" in src, src
        d.goto(BASE + "/", wait_until="load"); d.wait_for_timeout(800)
        assert d.locator("img[src*='about-us-7894e9']").count() == 0, "purple group graphic still on homepage"
    c3("About section uses a genuine portrait, purple graphic removed", portrait)

    def arrows():
        d.goto(BASE + "/services", wait_until="load"); d.wait_for_timeout(1500)
        card = d.locator("main ul li a").first
        card.scroll_into_view_if_needed(); d.wait_for_timeout(500)
        arrow = card.locator("svg").last
        before = arrow.evaluate("e => getComputedStyle(e).opacity")
        card.hover(); d.wait_for_timeout(600)
        after = arrow.evaluate("e => getComputedStyle(e).opacity")
        assert float(before) < 0.2 and float(after) > 0.8, (before, after)
    c3("Card arrow animates in on hover", arrows)

    def zoom():
        d.goto(BASE + "/services", wait_until="load"); d.wait_for_timeout(1500)
        card = d.locator("main ul li a").first
        card.scroll_into_view_if_needed(); d.wait_for_timeout(400)
        # Tailwind v4 emits the scale property, not transform
        img = card.locator("img")
        t0 = img.evaluate("e => getComputedStyle(e).scale")
        card.hover(); d.wait_for_timeout(900)
        t1 = img.evaluate("e => getComputedStyle(e).scale")
        assert t0 != t1 and t1 not in ("none", ""), (t0, t1)
    c3("Card image zooms on hover", zoom)

    def ctaarrow():
        d.goto(BASE + "/", wait_until="load"); d.wait_for_timeout(1200)
        read = "() => { const a = [...document.querySelectorAll('main a')].find(x => x.textContent.trim().startsWith('Request a Consultation')); return getComputedStyle(a.querySelector('svg')).translate; }"
        a = d.evaluate(read)
        btn = d.get_by_role("link", name="Request a Consultation").first
        bx = btn.bounding_box(); d.mouse.move(bx["x"] + bx["width"] / 2, bx["y"] + bx["height"] / 2); d.wait_for_timeout(700)
        bb = d.evaluate(read)
        assert a != bb and bb not in ("none", ""), (a, bb)
    c3("Hero CTA arrow animates on hover", ctaarrow)

    m = b.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    def menuicon():
        m.goto(BASE + "/", wait_until="load"); m.wait_for_timeout(900)
        read = "() => { const s = document.querySelectorAll('header button[aria-expanded] span span'); return [...s].map(e => getComputedStyle(e).rotate + '|' + getComputedStyle(e).opacity); }"
        t0 = m.evaluate(read)
        assert len(t0) == 3, t0
        m.locator("button[aria-label='Menu']").click(); m.wait_for_timeout(700)
        t1 = m.evaluate(read)
        assert t0 != t1, (t0, t1)
        assert "45deg" in t1[0] and float(t1[1].split("|")[1]) < 0.2, t1
        assert m.locator("header button[aria-label='Menu'][aria-expanded='true']").count() == 1
        assert m.locator("button[aria-label='Close menu']").count() == 1, "duplicate close labels"
    c3("Menu icon morphs to a cross when opened", menuicon)

    def perf():
        d.goto(BASE + "/", wait_until="load")
        d.evaluate("window.__cls=0; new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:'layout-shift',buffered:true})")
        for y in range(0, 8000, 500):
            d.evaluate(f"window.scrollTo(0,{y})"); d.wait_for_timeout(110)
        d.wait_for_timeout(1200)
        cls = d.evaluate("window.__cls")
        kb = d.evaluate("Math.round(performance.getEntriesByType('resource').reduce((a,r)=>a+(r.transferSize||0),0)/1024)")
        print(f"   [measured] CLS={round(cls,4)} totalKB={kb}")
        assert cls < 0.1, f"CLS {cls}"
    c3("Cumulative layout shift under 0.1 on the homepage", perf)

    b.close()
for r in r3: print(*r)
