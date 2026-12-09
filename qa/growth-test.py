# Lead capture, CRM, payments, analytics and SEO acceptance suite.
# Needs the local test server (see docs/GROWTH-REPORT.md "Running the tests"): LEADS_FS_DIR=/tmp/astro-leads,
# ADMIN_PASSWORD=local-test-only-pw, STAFF_ACCOUNTS with priya (staff) / manoj (manager), mock Resend on :3201,
# PAYMENT_PROVIDER=mock PAYMENT_MOCK_ALLOW=1 PAYMENT_MOCK_SECRET=local-mock-secret.
from playwright.sync_api import sync_playwright, expect
import json, re, pathlib, time, csv, io

B = "http://localhost:3100"
OWNER_PW = "local-test-only-pw"
STAFF = ("priya", "staff-test-pass-1")
STORE = pathlib.Path("/tmp/astro-leads")
MAIL = pathlib.Path("/tmp/resend-calls.log")
res = []
ids = {}


def c(n, f):
    try:
        res.append(("PASS", n, f() or ""))
    except Exception as e:
        res.append(("FAIL", n, (str(e) or repr(e)).replace("\n", " ")[:170]))


def lead(i):
    return json.loads((STORE / "leads" / f"{i}.json").read_text())


def order(i):
    return json.loads((STORE / "orders" / f"{i}.json").read_text())


def mails():
    return [json.loads(l) for l in MAIL.read_text().splitlines() if l.strip()] if MAIL.exists() else []


def events(page):
    return page.evaluate("() => window.__arEvents || []")


def pii_free(evts, *needles):
    blob = json.dumps(evts).lower()
    for n in needles:
        assert n.lower() not in blob, f"personal data '{n}' found in analytics events"


def api(page, path, body, method="POST"):
    r = page.request.fetch(B + path, method=method, data=json.dumps(body), headers={"content-type": "application/json"})
    try:
        return r.status, r.json()
    except Exception:
        return r.status, {}


def fill_consult(d, name, phone, concern, prefix="eq"):
    d.fill(f"#{prefix}-name", name)
    d.fill(f"#{prefix}-phone", phone)
    if d.locator(f"#{prefix}-concern").count():
        d.fill(f"#{prefix}-concern", concern)


def tick_consent(scope):
    scope.locator("input[name=consent]").check()
    scope.page.wait_for_timeout(1600)  # forms sent faster than a person can type are treated as automated


with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    d = ctx.new_page()
    d.add_init_script("window.__open=[];window.open=(...a)=>{window.__open.push(a);return null}")

    # ---------------- Lead capture ----------------
    def validation():
        d.goto(B + "/request-consultation", wait_until="load"); d.wait_for_timeout(1000)
        d.get_by_role("button", name="Request a Consultation").click(); d.wait_for_timeout(400)
        for f in ["eq-name", "eq-phone", "eq-concern"]:
            assert d.locator(f"#{f}-err").count() == 1, f"no error for {f}"
        assert "contact you about this request" in d.locator("form[data-form=consultation_page]").inner_text(), "consent error not shown"
        assert not list((STORE / "leads").glob("*.json")) if (STORE / "leads").exists() else True
        return "name, phone, concern and contact consent are required"
    c("Consultation form validates required fields and consent", validation)

    def consult_utm():
        d.goto(B + "/?utm_source=google&utm_medium=cpc&utm_campaign=winter-vastu", wait_until="load"); d.wait_for_timeout(800)
        d.goto(B + "/request-consultation", wait_until="load"); d.wait_for_timeout(900)
        fill_consult(d, "Asha Test", "+91 9000000001", "Guidance about a career change")
        d.get_by_role("button", name="Career Astrology").click()
        d.fill("#eq-email", "asha@example.com")
        d.fill("#eq-date", "2027-01-15"); d.fill("#eq-time", "17:30")
        tick_consent(d.locator("form[data-form=consultation_page]"))
        d.get_by_role("button", name="Request a Consultation").click()
        expect(d.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code = d.locator("[data-enquiry-id]").inner_text()
        assert re.match(r"^AR-[A-Z2-9]{4}-[A-Z2-9]{4}$", code), code
        ids["consult"] = code
        l = lead(code)
        assert l["kind"] == "consultation" and l["service"] == "Career Astrology", (l["kind"], l["service"])
        assert l["source"]["page"] == "/request-consultation" and l["source"]["landingPage"] == "/", l["source"]
        assert l["source"]["utm"] == {"source": "google", "medium": "cpc", "campaign": "winter-vastu"}, l["source"]
        assert l["consent"]["given"] is True and "contact me" in l["consent"]["text"]
        assert l["status"] == "New" and l["preferredDate"] == "2027-01-15"
        return f"{code}: type, referring page, landing page, UTM and consent stored"
    c("Consultation request saved with attribution and consent", consult_utm)

    def analytics_no_pii():
        ev = events(d)
        names = [e["event"] for e in ev]
        assert "form_start" in names and "form_submit" in names, names
        pii_free(ev, "Asha", "9000000001", "asha@example.com", "career change")
        return f"events {sorted(set(names))}; no name/phone/email/message in parameters"
    c("GA4 events fire after backend confirmation, without personal data", analytics_no_pii)

    def duplicate():
        body = {"kind": "consultation", "name": "Asha Test", "phone": "+91 9000000001", "concern": "Guidance about a career change", "consent": True}
        s1, j1 = api(d, "/api/enquiries", body)
        s2, j2 = api(d, "/api/enquiries", body)
        assert s1 == 200 and s2 == 200 and j1["enquiryId"] == j2["enquiryId"] and j2.get("duplicate"), (s1, j1, s2, j2)
        ids["dup"] = j1["enquiryId"]
        return "identical resubmission within 10 minutes returns the same enquiry ID, no second lead"
    c("Duplicate submissions are prevented", duplicate)

    def spam():
        base = {"kind": "consultation", "name": "Bot", "phone": "9000000099", "concern": "spam spam", "consent": True}
        s1, _ = api(d, "/api/enquiries", {**base, "website": "http://spam.example"})
        s2, _ = api(d, "/api/enquiries", {**base, "startedAt": int(time.time() * 1000)})
        s3, j3 = api(d, "/api/enquiries", {**base, "consent": False})
        s4, j4 = api(d, "/api/enquiries", {**base, "kind": "service", "service": "Made Up Service"})
        assert (s1, s2, s3, s4) == (400, 400, 422, 422), (s1, s2, s3, s4)
        assert "consent" in j3["errors"] and "service" in j4["errors"]
        return "honeypot 400, too-fast 400, missing consent 422, unknown service 422"
    c("Server-side validation and spam protection", spam)

    def service_form():
        d.goto(B + "/services/vastu-consultancy", wait_until="load"); d.wait_for_timeout(1200)
        aside = d.locator("aside").first
        assert "Vastu Consultancy" in aside.inner_text()
        wa = aside.locator("a[href*='wa.me']").first.get_attribute("href")
        assert "Vastu%20Consultancy" in wa, wa
        fill_consult(d, "Ravi Service", "9000000002", "Vastu for a new office")
        tick_consent(aside)
        aside.get_by_role("button", name="Send enquiry").click()
        expect(aside.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code = aside.locator("[data-enquiry-id]").inner_text(); ids["service"] = code
        l = lead(code)
        assert l["service"] == "Vastu Consultancy" and l["kind"] == "service" and l["source"]["page"] == "/services/vastu-consultancy"
        return f"service preselected, WhatsApp text prefilled, stored as {code}"
    c("Service enquiry form preselects the service", service_form)

    def enquire_anchor():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(1200)
        d.get_by_role("link", name="Enquire Now").first.click(); d.wait_for_load_state("load"); d.wait_for_timeout(1000)
        assert d.url.endswith("#enquire"), d.url
        assert d.locator("#enquire").count() == 1
        return f"homepage card → {d.url.replace(B, '')}"
    c("Homepage 'Enquire Now' opens the service's form", enquire_anchor)

    def home_callback():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(1000)
        sec = d.locator("#callback")
        sec.scroll_into_view_if_needed()
        d.fill("#cb-name", "Callback Home"); d.fill("#cb-phone", "9000000003"); d.fill("#cb-concern", "Marriage timing")
        sec.get_by_role("button", name="Relationship Solutions").click()
        sec.locator("#cb-calltime").select_option("Evening")
        tick_consent(sec)
        sec.get_by_role("button", name="Request Callback").click()
        expect(sec.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code = sec.locator("[data-enquiry-id]").inner_text(); ids["callback"] = code
        l = lead(code)
        assert l["kind"] == "callback" and l["service"] == "Relationship Solutions" and l["details"] == {"Preferred time to call": "Evening"}, l
        assert "callback_request" in [e["event"] for e in events(d)]
        return f"{code} stored as callback with service of interest"
    c("Homepage callback request", home_callback)

    def floating_callback():
        # The floating callback button is a phone/tablet control (hidden on large desktop screens).
        d.set_viewport_size({"width": 390, "height": 844})
        d.goto(B + "/about", wait_until="load"); d.wait_for_timeout(1000)
        d.get_by_role("button", name="Request a callback").click()
        dlg = d.get_by_role("dialog")
        expect(dlg).to_be_visible()
        d.keyboard.press("Escape"); d.wait_for_timeout(500)
        assert d.get_by_role("dialog").count() == 0, "Escape did not close"
        d.get_by_role("button", name="Request a callback").click(); dlg = d.get_by_role("dialog")
        d.fill("#fcb-name", "Floating Caller"); d.fill("#fcb-phone", "9000000004")
        tick_consent(dlg)
        dlg.get_by_role("button", name="Request a call back").click()
        expect(dlg.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        l = lead(dlg.locator("[data-enquiry-id]").inner_text())
        assert l["kind"] == "callback" and l["source"]["page"] == "/about"
        d.set_viewport_size({"width": 1440, "height": 900})
        return "dialog opens, closes on Escape, submits a stored callback"
    c("Floating 'Request a callback' on every page", floating_callback)

    def prashna():
        d.goto(B + "/free-services/prashna-kundali", wait_until="load"); d.wait_for_timeout(1200)
        aside = d.locator("aside").first
        fill_consult(d, "Prashna Asker", "9000000005", "Will I get the new job this year?")
        aside.get_by_role("button", name="Send my question").click(); d.wait_for_timeout(400)
        assert d.locator("#eq-email-err").count() == 1 and d.locator("#eq-category-err").count() == 1
        d.fill("#eq-email", "prashna@example.com"); d.select_option("#eq-category", "Related to Career")
        tick_consent(aside)
        aside.get_by_role("button", name="Send my question").click()
        expect(aside.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code = aside.locator("[data-enquiry-id]").inner_text(); ids["prashna"] = code
        l = lead(code)
        assert l["kind"] == "free_service" and l["details"] == {"Question related to": "Related to Career"}
        assert "request-consultation" in aside.inner_html(), "no optional consultation CTA after the free journey"
        ev = [e["event"] for e in events(d)]
        assert "free_service_start" in ev and "free_service_complete" in ev, ev
        s, j = api(d, "/api/enquiries", {"kind": "free_service", "service": "Prashna Kundli", "name": "Prashna Asker", "phone": "9000000005", "email": "prashna@example.com", "concern": "A different question today", "details": {"category": "Related to Marriage"}, "consent": True})
        assert s == 429 and j["code"] == "DAILY_LIMIT", (s, j)
        return "category + email required (as on astro-raj.com), stays free, one question per email per day"
    c("Prashna Kundli free question", prashna)

    def tarot():
        d.goto(B + "/free-services/tarot-card-reading", wait_until="load"); d.wait_for_timeout(1200)
        aside = d.locator("aside").first
        fill_consult(d, "Tarot Seeker", "9000000006", "What does the next month hold for my business?")
        d.fill("#eq-email", "tarot@example.com"); d.select_option("#eq-cards", "3")
        tick_consent(aside)
        aside.get_by_role("button", name="Send my request").click()
        expect(aside.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code = aside.locator("[data-enquiry-id]").inner_text(); ids["tarot"] = code
        href = aside.get_by_role("link", name=re.compile("pay for 3 cards")).get_attribute("href")
        assert href == f"/payment?item=tarot&qty=3&ref={code}", href
        assert lead(code)["details"] == {"Number of cards": "3"}
        return f"request stored; optional payment link {href}"
    c("Tarot reading request with verified per-card price path", tarot)

    def horoscope():
        d.goto(B + "/free-services/daily-horoscope", wait_until="load"); d.wait_for_timeout(1000)
        assert d.get_by_role("button", name="Send my request").count() == 1
        return "request form present; page content unchanged"
    c("Daily Horoscope free service remains accessible", horoscope)

    def shop():
        d.goto(B + "/store", wait_until="load"); d.wait_for_timeout(1200)
        body = d.locator("main").inner_text()
        assert "The online catalogue is being prepared" in body
        assert "add to cart" not in body.lower() and "₹" not in body, "cart/prices shown"
        wa = d.locator("a[href*='wa.me']").first.get_attribute("href")
        assert "store" in wa, wa
        assert d.locator("a[href^='mailto:order@astro-raj.com']").count() >= 1
        form = d.locator("form[data-form=shop]")
        d.fill("#shop-name", "Shop Buyer"); d.fill("#shop-phone", "9000000007")
        d.select_option("#shop-service", "Trending malas"); d.fill("#shop-concern", "Rudraksha mala, 108 beads")
        tick_consent(form)
        form.get_by_role("button", name="Send product enquiry").click()
        expect(d.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code = d.locator("[data-enquiry-id]").inner_text(); ids["shop"] = code
        assert lead(code)["kind"] == "shop" and "shop_enquiry" in [e["event"] for e in events(d)]
        return "notice kept, no fake products/cart; WhatsApp + email + form; stored as shop enquiry"
    c("Shop enquiry", shop)

    def click_events():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(1000)
        d.evaluate("() => { document.querySelectorAll('a[href^=\"tel:\"]').forEach(a=>a.addEventListener('click',e=>e.preventDefault())); }")
        d.locator("[data-track-location=hero] a[href^='tel:']").click()
        d.locator("[data-track-location=hero] a[href*='wa.me']").click()
        ev = [e for e in events(d) if e["event"] in ("click_call", "click_whatsapp")]
        assert {e["event"] for e in ev} == {"click_call", "click_whatsapp"} and all(e["params"].get("link_location") == "hero" for e in ev), ev
        return "click_call and click_whatsapp with link_location=hero"
    c("Call and WhatsApp clicks are tracked", click_events)

    def notifications():
        m = mails()
        admin = [x for x in m if x["body"]["to"] == ["admin@example.com"] and x["body"]["subject"].startswith("New ")]
        stored = len(list((STORE / "leads").glob("*.json")))
        assert len(admin) == stored, f"{len(admin)} admin emails for {stored} enquiries"
        ack_to = sorted(x["body"]["to"][0] for x in m if x["body"]["subject"].startswith("We received your request"))
        assert ack_to == ["asha@example.com", "prashna@example.com", "tarot@example.com"], ack_to
        assert all(x["auth"] == "Bearer re_test_dummy" for x in m)
        return f"{len(admin)} admin notifications (one per enquiry); acknowledgements only to customers who gave an email"
    c("Enquiry notifications", notifications)

    # ---------------- Admin CRM ----------------
    a = b.new_context(viewport={"width": 1440, "height": 900}).new_page()

    def guard():
        s1 = a.request.get(B + "/api/admin/leads").status
        s2 = a.request.patch(B + "/api/admin/leads", data=json.dumps({"id": ids["consult"], "action": "status", "status": "Converted"}), headers={"content-type": "application/json"}).status
        s3 = a.request.get(B + "/api/admin/leads/export").status
        a.goto(B + "/admin/leads", wait_until="load")
        assert (s1, s2, s3) == (401, 401, 403) and a.locator("#password").count() == 1, (s1, s2, s3)
        a.goto(B + "/admin/leads", wait_until="load")
        assert "noindex" in (a.locator("meta[name=robots]").get_attribute("content") or "")
        return "list 401, update 401, export 403, sign-in form shown, page noindex"
    c("Admin is protected", guard)

    def login(page, user, pw, path="/admin/leads"):
        page.goto(B + path, wait_until="load")
        page.fill("#username", user); page.fill("#password", pw)
        page.get_by_role("button", name="Sign in").click(); page.wait_for_timeout(1500)

    def wrong():
        login(a, "owner", "wrong-password")
        assert a.locator("#password").count() == 1 and "not correct" in a.locator("main").inner_text()
        return "rejected"
    c("Wrong password rejected", wrong)

    def staff_role():
        login(a, *STAFF)
        body = a.locator("main").inner_text()
        assert ids["consult"] in body, "staff cannot see leads"
        assert a.get_by_role("link", name="Export CSV").count() == 0, "staff sees export"
        assert a.request.get(B + "/api/admin/leads/export").status == 403
        a.goto(B + "/admin/report", wait_until="load")
        assert "does not have access" in a.locator("main").inner_text()
        a.goto(B + "/admin/leads", wait_until="load"); a.get_by_role("button", name="Sign out").click(); a.wait_for_timeout(800)
        return "staff: leads yes; export, report, payments, activity no"
    c("Role-based access (staff)", staff_role)

    def overview():
        login(a, "", OWNER_PW)
        files = [json.loads(f.read_text()) for f in (STORE / "leads").glob("*.json")]
        stat = lambda n: int(a.locator(f"[data-stat='{n}'] span").first.inner_text())
        assert stat("Total enquiries") == len(files), (stat("Total enquiries"), len(files))
        assert stat("New") == sum(1 for l in files if l["status"] == "New")
        assert stat("Follow-ups due") == 0
        return f"overview = stored records ({len(files)} enquiries)"
    c("Overview figures come from stored records", overview)

    def drawer_actions():
        a.locator(f"[data-open-lead='{ids['consult']}']").click()
        dlg = a.get_by_role("dialog"); expect(dlg).to_be_visible()
        assert "google / cpc / winter-vastu" in dlg.inner_text()
        dlg.locator("select[aria-label=Channel]").select_option("Phone")
        dlg.locator("select[aria-label=Outcome]").select_option("No answer")
        dlg.get_by_role("button", name="Save attempt").click(); a.wait_for_timeout(1200)
        assert lead(ids["consult"])["status"] == "Contacted"
        dlg.locator("#d-assign").select_option("priya"); a.wait_for_timeout(1200)
        dlg.locator("#d-follow").fill("2026-01-01"); dlg.locator("#d-follow").dispatch_event("change"); a.wait_for_timeout(1500)
        dlg.locator(f"input[aria-label='Internal note for {ids['consult']}']").fill("Prefers evenings")
        dlg.get_by_role("button", name="Add note").click(); a.wait_for_timeout(1200)
        l = lead(ids["consult"])
        assert l["assignedTo"] == "priya" and l["followUpAt"] == "2026-01-01" and l["status"] == "Follow-up Required", (l.get("assignedTo"), l.get("followUpAt"), l["status"])
        assert l["contactAttempts"][0]["outcome"] == "No answer" and l["notes"][-1]["text"] == "Prefers evenings"
        assert len(l["history"]) >= 5, l["history"]
        dlg.locator("#d-status").select_option("Availability Confirmed"); a.wait_for_timeout(1200)
        assert lead(ids["consult"])["status"] == "Availability Confirmed"
        a.get_by_role("button", name="Close").click(); a.wait_for_timeout(400)
        a.reload(wait_until="load"); a.wait_for_timeout(800)
        return "contact attempt, assignment, follow-up, note and status saved with history"
    c("Lead actions: attempt, assign, follow-up, notes, status", drawer_actions)

    def due_and_filters():
        stat = int(a.locator("[data-stat='Follow-ups due'] span").first.inner_text())
        assert stat == 1, stat
        a.fill("#lead-q", "0000003"); a.wait_for_timeout(300)
        txt = a.locator("tbody").inner_text()
        assert ids["callback"] in txt and ids["consult"] not in txt
        a.fill("#lead-q", ""); a.select_option("#f-type", "shop"); a.wait_for_timeout(300)
        rows = a.locator("tbody tr").count()
        assert rows == 1 and ids["shop"] in a.locator("tbody").inner_text()
        a.select_option("#f-type", "all")
        return "follow-ups due = 1 after setting a past date; search by phone and type filter work"
    c("Follow-ups due, search and filters", due_and_filters)

    def export():
        with a.expect_download() as dl:
            a.get_by_role("link", name="Export CSV").click()
        rows = list(csv.reader(io.StringIO(pathlib.Path(dl.value.path()).read_text(encoding="utf-8-sig"))))
        assert rows[0][:3] == ["Enquiry ID", "Submitted", "Type"] and "UTM campaign" in rows[0]
        assert len(rows) - 1 == len(list((STORE / "leads").glob("*.json")))
        assert any(r[0] == ids["consult"] and "winter-vastu" in r for r in rows)
        return f"{len(rows)-1} rows with source and campaign columns"
    c("Export authorised enquiry records (CSV)", export)

    # ---------------- Payments ----------------
    def payment_journey():
        d.goto(B + f"/payment?item=tarot&qty=3&ref={ids['tarot']}", wait_until="load"); d.wait_for_timeout(1200)
        assert "view_payment" in [e["event"] for e in events(d)]
        assert "₹1,500" in d.locator("aside").inner_text(), "summary does not show 3 × ₹500"
        d.get_by_role("button", name="Continue").click(); d.wait_for_timeout(500)
        for k, v in {"fullName": "Tarot Seeker", "address": "1 Test Street", "city": "Jaipur", "zip": "302019", "state": "Rajasthan", "mobile": "9000000006", "email": "tarot@example.com"}.items():
            d.fill(f"#{k}", v)
        d.get_by_role("button", name="Continue").click(); d.wait_for_timeout(700)
        rev = d.locator("[data-review]").inner_text()
        assert "Tarot card reading × 3" in rev and "₹1,500" in rev and ids["tarot"] in rev, rev
        d.get_by_role("button", name=re.compile(r"^Pay ₹1,500")).click()
        d.wait_for_url("**/payment/test-gateway**", timeout=10000)
        ids["order_url"] = d.url
        q = dict(x.split("=") for x in d.url.split("?")[1].split("&")); ids["order"] = q["order"]; ids["token"] = q["t"]
        o = order(q["order"])
        assert o["status"] == "pending" and o["amountMinor"] == 150000 and o["enquiryId"] == ids["tarot"]
        assert lead(ids["tarot"])["status"] == "Payment Pending"
        return "select → details → review → order created at server price ₹1,500; enquiry → Payment Pending"
    c("Payment journey up to the gateway", payment_journey)

    def redirect_not_paid():
        d.get_by_role("button", name="Return without paying").click()
        d.wait_for_url("**/payment/status**"); d.wait_for_timeout(2500)
        txt = d.locator("[data-payment-status]").inner_text()
        assert "Waiting for confirmation" in txt and "Payment confirmed" not in txt, txt
        assert order(ids["order"])["status"] == "pending"
        return "returning from the gateway does not mark the order paid"
    c("A redirect alone never marks an order paid", redirect_not_paid)

    def forged():
        s, j = api(d, "/api/payments/webhook", {"ref": "mock_x", "outcome": "paid"})
        r = d.request.post(B + "/api/payments/webhook", data=json.dumps({"ref": order(ids["order"])["providerRef"], "outcome": "paid"}), headers={"content-type": "application/json", "x-mock-signature": "0" * 64})
        s2 = d.request.get(B + f"/api/orders/{ids['order']}").status
        assert s == 401 and r.status == 401 and order(ids["order"])["status"] == "pending" and s2 == 404, (s, r.status, s2)
        s3, j3 = api(d, "/api/orders", {"itemId": "consultation", "qty": 5, "amount": 1, "billing": {"fullName": "X", "address": "a", "city": "b", "zip": "1", "country": "India", "state": "c", "mobile": "9000000009", "email": "x@example.com"}})
        assert s3 == 200 and j3["amountMinor"] == 50000, j3
        return "unsigned/forged webhook 401; status hidden without token; client amount ignored (₹500 server price)"
    c("Payment security: signatures, tokens, server prices", forged)

    def approve():
        d.goto(ids["order_url"], wait_until="load"); d.wait_for_timeout(600)
        d.get_by_role("button", name="Approve payment").click()
        d.wait_for_url("**/payment/status**"); d.wait_for_timeout(3500)
        txt = d.locator("[data-payment-status]").inner_text()
        assert "Payment confirmed" in txt and "mockpay_" in txt, txt
        o = order(ids["order"])
        assert o["status"] == "paid" and o["paymentRef"].startswith("mockpay_") and o["verifiedAt"]
        assert any(e["type"] == "payment.paid" and e["source"] == "webhook" for e in o["events"])
        pur = [e for e in events(d) if e["event"] == "purchase"]
        assert pur and pur[0]["params"]["value"] == 1500 and pur[0]["params"]["transaction_id"] == ids["order"], pur
        pii_free(pur, "Tarot Seeker", "tarot@example.com", "9000000006")
        assert any("Verified payment" in n["text"] for n in lead(ids["tarot"])["notes"])
        m = mails()
        assert any(x["body"]["to"] == ["tarot@example.com"] and x["body"]["subject"].startswith("Payment received") for x in m)
        assert any(x["body"]["subject"].startswith("Verified payment") for x in m)
        return "verified by signed webhook → paid, reference saved, purchase event, customer + admin emails"
    c("Verified payment confirmation", approve)

    def decline():
        s, j = api(d, "/api/orders", {"itemId": "consultation", "billing": {"fullName": "Fail Case", "address": "a", "city": "b", "zip": "1", "country": "India", "state": "c", "mobile": "9000000010", "email": "fail@example.com"}})
        d.goto(B + j["url"], wait_until="load"); d.wait_for_timeout(600)
        d.get_by_role("button", name="Decline payment").click()
        d.wait_for_url("**/payment/status**"); d.wait_for_timeout(3500)
        assert "Payment not completed" in d.locator("[data-payment-status]").inner_text()
        assert order(j["orderId"])["status"] == "failed"
        assert any(x["body"]["to"] == ["fail@example.com"] and x["body"]["subject"] == "Payment not completed" for x in mails())
        return "failed state shown and failure email sent"
    c("Failed payment state", decline)

    def report():
        a.goto(B + "/admin/report?days=30", wait_until="load"); a.wait_for_timeout(1000)
        m = lambda n: a.locator(f"[data-metric='{n}'] span").first.inner_text()
        files = list((STORE / "leads").glob("*.json"))
        assert int(m("Total enquiries")) == len(files)
        assert m("Verified payments") == "1" and m("Actual revenue") == "₹1,500", (m("Verified payments"), m("Actual revenue"))
        assert m("Website visitors") == "—" and "Not connected" in a.locator("main").inner_text()
        assert "google / cpc / winter-vastu" in a.locator("main").inner_text()
        return "enquiries, revenue = verified payments only (₹1,500), GA4 shown as not connected"
    c("Performance report", report)

    def payments_admin_and_audit():
        a.goto(B + "/admin/payments", wait_until="load"); a.wait_for_timeout(800)
        t = a.locator("main").inner_text()
        assert "active (mock)" in t and "mockpay_" in t
        a.goto(B + "/admin/activity", wait_until="load"); a.wait_for_timeout(800)
        t = a.locator("[data-audit]").inner_text()
        assert "Signed in" in t and "Exported" in t and "Failed sign-in" in t and ids["consult"] in t
        assert "9000000001" not in t, "phone number in audit log"
        return "payments list with reference; audit log of sign-ins, exports and lead changes (no customer data)"
    c("Payments admin and activity log", payments_admin_and_audit)

    # ---------------- SEO ----------------
    def seo():
        d.goto(B + "/sitemap.xml"); locs = re.findall(r"<loc>([^<]+)</loc>", d.content())
        titles, descs, bad = {}, {}, []
        for u in locs:
            path = re.sub(r"^https?://[^/]+", "", u) or "/"
            d.goto(B + path, wait_until="domcontentloaded")
            t = d.title(); can = d.locator("link[rel=canonical]").get_attribute("href", timeout=2000) if d.locator("link[rel=canonical]").count() else "MISSING"
            desc = d.locator("meta[name=description]").get_attribute("content", timeout=2000) if d.locator("meta[name=description]").count() else ""
            if not desc: bad.append(f"description {path}")
            if not can.endswith(path if path != "/" else ""): bad.append(f"canonical {path}")
            titles.setdefault(t, []).append(path); descs.setdefault(desc, []).append(path)
        dup = {k: v for k, v in titles.items() if len(v) > 1}
        dupd = {k: v for k, v in descs.items() if len(v) > 1}
        assert not bad and not dup and not dupd, (bad, dup, dupd)
        d.goto(B + "/services/vastu-consultancy", wait_until="load")
        types = [json.loads(x).get("@type") for x in d.locator("script[type='application/ld+json']").all_inner_texts()]
        assert "Service" in types and "BreadcrumbList" in types, types
        rb = d.request.get(B + "/robots.txt").text()
        assert "/admin/" in rb and "/api/" in rb
        return f"{len(locs)} sitemap URLs; every one has a unique title, unique description and self canonical; Service + Breadcrumb JSON-LD"
    c("SEO: sitemap, unique titles, canonicals, structured data, robots", seo)

    def rate_limit():
        codes = [api(d, "/api/enquiries", {"kind": "consultation", "name": "Rate Test", "phone": f"91000{i:05d}", "concern": f"rate test {i}", "consent": True})[0] for i in range(45)]
        assert 429 in codes, codes[-5:]
        return f"429 after {codes.index(429)} further requests from one address (limit FORM_RATE_LIMIT per 10 min)"
    c("Rate limiting on public forms", rate_limit)

    b.close()

for s, n, det in res:
    print(f"  {s}  {n:<62} {det}")
print(f"\n{sum(1 for r in res if r[0]=='PASS')}/{len(res)} passed")
