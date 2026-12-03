from playwright.sync_api import sync_playwright, expect
import json, re, pathlib
B="http://localhost:3100"; PW="local-test-only-pw"
res=[]
def c(n,f):
    try: res.append(("PASS",n,f() or ""))
    except Exception as e: res.append(("FAIL",n,(str(e) or repr(e)).replace("\n"," ")[:150]))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1440,"height":900})

    def validation():
        d.goto(B+"/request-consultation",wait_until="load"); d.wait_for_timeout(1200)
        d.get_by_role("button",name="Request a Consultation").click(); d.wait_for_timeout(500)
        for f in ["eq-name","eq-phone","eq-concern"]:
            assert d.locator(f"#{f}-err").count()==1, f"no error for {f}"
        d.fill("#eq-phone","abc"); d.get_by_role("button",name="Request a Consultation").click(); d.wait_for_timeout(400)
        assert "valid mobile" in d.locator("#eq-phone-err").inner_text()
        return "3 required fields validated; phone format checked"
    c("Consultation form validation",validation)

    enquiry_id={}
    def submit():
        d.goto(B+"/request-consultation",wait_until="load"); d.wait_for_timeout(1000)
        d.fill("#eq-name","Test Customer")
        d.fill("#eq-phone","+91 9000000001")
        d.fill("#eq-concern","Guidance about a career change")
        d.fill("#eq-date","2027-01-15")
        d.fill("#eq-time","17:30")
        d.fill("#eq-message","Evenings suit me best")
        d.get_by_role("button",name="Request a Consultation").click()
        expect(d.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code=d.locator("code").first.inner_text()
        assert re.match(r"^AR-[A-Z2-9]{4}-[A-Z2-9]{4}$",code), code
        enquiry_id["consult"]=code
        body=d.locator("main").inner_text()
        assert "confirm" in body.lower(), "no availability-confirmation wording"
        assert "confirmed appointment" not in body.lower().replace("not a confirmed appointment","")
        return f"saved and returned enquiry id {code}"
    c("Consultation request submits and returns an enquiry ID",submit)

    def persisted():
        f=pathlib.Path("/tmp/astro-leads")/f"{enquiry_id['consult']}.json"
        assert f.exists(), f"not written to the store: {f}"
        lead=json.loads(f.read_text())
        assert lead["name"]=="Test Customer" and lead["phone"]=="+91 9000000001"
        assert lead["status"]=="New" and lead["kind"]=="consultation"
        assert lead["preferredDate"]=="2027-01-15" and lead["preferredTime"]=="17:30"
        return f"stored with status New, preferred date/time captured"
    c("Enquiry is saved to the backend",persisted)

    def service_form():
        d.goto(B+"/services/vastu-consultancy",wait_until="load"); d.wait_for_timeout(1500)
        assert d.get_by_text("Enquiry about").count()==1, "service not preselected"
        assert "Vastu Consultancy" in d.locator("aside").inner_text()
        d.fill("#eq-name","Service Tester")
        d.fill("#eq-phone","9000000002")
        d.fill("#eq-concern","Vastu for a new office")
        d.get_by_role("button",name="Send enquiry").click()
        expect(d.get_by_text("Request received", exact=True)).to_be_visible(timeout=10000)
        code=d.locator("aside code").first.inner_text()
        enquiry_id["service"]=code
        lead=json.loads((pathlib.Path("/tmp/astro-leads")/f"{code}.json").read_text())
        assert lead["service"]=="Vastu Consultancy" and lead["kind"]=="service", lead
        return f"service preselected and stored against '{lead['service']}'"
    c("Service page enquiry form preselects the service",service_form)

    def forms_everywhere():
        missing=[]
        for r in ["/services/career-astrology","/services/relationship-solutions","/services/face-reading",
                  "/free-services/tarot-card-reading","/remedies/divorce-problem-solution"]:
            d.goto(B+r,wait_until="load"); d.wait_for_timeout(700)
            if d.get_by_text("Book / Enquire").count()==0: missing.append(r)
        assert not missing, f"no enquiry form on: {missing}"
        return "enquiry form present on service, free-service and remedy pages"
    c("Every service-type page has a booking/enquiry form",forms_everywhere)

    # ---- admin ----
    def admin_guard():
        r=d.request.get(B+"/api/admin/leads")
        assert r.status==401, r.status
        r2=d.request.patch(B+"/api/admin/leads",data=json.dumps({"id":enquiry_id["consult"],"status":"Converted"}),headers={"content-type":"application/json"})
        assert r2.status==401, r2.status
        d.goto(B+"/admin/leads",wait_until="load")
        assert d.locator("#password").count()==1, "no sign-in gate"
        return "list and update refuse without a session; page shows a sign-in form"
    c("Admin API and page are protected",admin_guard)

    def admin_wrong_pw():
        d.fill("#password","wrong"); d.get_by_role("button",name="Sign in").click(); d.wait_for_timeout(900)
        assert d.locator("#password").count()==1 and "not correct" in d.locator("main").inner_text()
        return "wrong password rejected"
    c("Wrong admin password rejected",admin_wrong_pw)

    def admin_list():
        d.fill("#password",PW); d.get_by_role("button",name="Sign in").click(); d.wait_for_timeout(1500)
        body=d.locator("main").inner_text()
        assert enquiry_id["consult"] in body and enquiry_id["service"] in body, "leads missing"
        assert "Test Customer" in body and "+91 9000000001" in body
        assert "Vastu Consultancy" in body
        return "both enquiries listed with name, phone and service"
    c("Admin lists real stored enquiries",admin_list)

    def admin_status():
        sel=d.locator(f"#st-{enquiry_id['consult']}")
        sel.select_option("Contacted"); d.wait_for_timeout(1500)
        lead=json.loads((pathlib.Path("/tmp/astro-leads")/f"{enquiry_id['consult']}.json").read_text())
        assert lead["status"]=="Contacted", lead["status"]
        sel.select_option("Availability Confirmed"); d.wait_for_timeout(1500)
        lead=json.loads((pathlib.Path("/tmp/astro-leads")/f"{enquiry_id['consult']}.json").read_text())
        assert lead["status"]=="Availability Confirmed", lead["status"]
        return "status persisted through New -> Contacted -> Availability Confirmed"
    c("Admin can change lead status",admin_status)

    def admin_note():
        card=d.locator("li").filter(has=d.locator(f"input[aria-label='Internal note for {enquiry_id['consult']}']")).first
        card.locator("input[aria-label^='Internal note']").fill("Called, prefers evenings")
        card.get_by_role("button",name="Add note").click(); d.wait_for_timeout(1600)
        lead=json.loads((pathlib.Path("/tmp/astro-leads")/f"{enquiry_id['consult']}.json").read_text())
        assert any("prefers evenings" in n["text"] for n in lead["notes"]), lead["notes"]
        assert "Called, prefers evenings" in d.locator("main").inner_text()
        return "internal note saved and shown"
    c("Admin can add internal notes",admin_note)

    def admin_filter():
        d.get_by_role("button",name=re.compile(r"^Availability Confirmed \(")).click(); d.wait_for_timeout(700)
        txt=d.locator("main").inner_text()
        assert enquiry_id["consult"] in txt and enquiry_id["service"] not in txt, "filter not applied"
        return "status filter narrows the list"
    c("Admin can filter by status",admin_filter)

    def no_fake():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(1200)
        t=d.locator("main").inner_text().lower()
        for bad in ["slots available","book now and confirm","instantly confirmed","available today"]:
            assert bad not in t, bad
        assert "confirm" in t
        return "no claim of instant availability; confirmation wording present"
    c("No fake availability claimed",no_fake)

    def signout():
        d.goto(B+"/admin/leads",wait_until="load"); d.wait_for_timeout(800)
        d.get_by_role("button",name="Sign out").click(); d.wait_for_timeout(1000)
        assert d.locator("#password").count()==1, "still signed in"
        return "sign out clears the session"
    c("Admin sign out",signout)

    b.close()
for s,n,det in res: print(f"  {s}  {n:<52} {det}")
print(f"\n{sum(1 for r in res if r[0]=='PASS')}/{len(res)} passed")
