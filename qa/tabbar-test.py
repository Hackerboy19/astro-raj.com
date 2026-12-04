from playwright.sync_api import sync_playwright, expect
B="http://localhost:3100"
res=[]
def c(n,f):
    try: f(); res.append(("PASS",n))
    except Exception as e: res.append(("FAIL",n,(str(e) or repr(e)).replace(chr(10)," ")[:160]))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    m=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    m.goto(B+"/",wait_until="load"); m.wait_for_timeout(1200)

    def present():
        bar=m.locator("nav[aria-label='Quick navigation']")
        expect(bar).to_be_visible()
        assert bar.locator("li").count()==5
        bx=bar.bounding_box()
        assert abs(bx["y"]+bx["height"]-844)<2, bx
        assert bx["width"]==390, bx
    c("Bar is fixed to the bottom, full width, 5 tabs", present)

    def targets():
        hs=m.eval_on_selector_all("nav[aria-label='Quick navigation'] a, nav[aria-label='Quick navigation'] button","e=>e.map(x=>x.getBoundingClientRect().height)")
        assert min(hs)>=44, hs
    c("All tabs meet the 44px touch target", targets)

    def stays():
        m.evaluate("window.scrollTo(0,4000)"); m.wait_for_timeout(600)
        bx=m.locator("nav[aria-label='Quick navigation']").bounding_box()
        assert abs(bx["y"]+bx["height"]-844)<2, bx
    c("Bar stays fixed while scrolling", stays)

    def categories():
        m.evaluate("window.scrollTo(0,0)"); m.wait_for_timeout(400)
        btn=m.get_by_role("button",name="Categories")
        assert btn.get_attribute("aria-expanded")=="false"
        btn.click(); m.wait_for_timeout(700)
        expect(m.locator("#mobile-drawer")).to_be_visible()
        assert btn.get_attribute("aria-expanded")=="true"
        m.keyboard.press("Escape")
        expect(m.locator("#mobile-drawer")).to_have_count(0, timeout=5000)
        m.wait_for_timeout(400)
    c("Categories opens the shared drawer and Escape closes it", categories)

    def header_sync():
        m.locator("header button[aria-label='Menu']").click(timeout=8000); m.wait_for_timeout(700)
        assert m.get_by_role("button",name="Categories").get_attribute("aria-expanded")=="true", "tab not in sync with header"
        m.locator("header button[aria-label='Menu']").click(force=True, timeout=8000); m.wait_for_timeout(700)
        assert m.get_by_role("button",name="Categories").get_attribute("aria-expanded")=="false"
    c("Header button and Categories tab share one state", header_sync)

    def active():
        m.goto(B+"/request-consultation",wait_until="load"); m.wait_for_timeout(900)
        about=m.locator("nav[aria-label='Quick navigation'] a[href='/request-consultation']")
        assert about.get_attribute("aria-current")=="page"
        assert "text-terracotta" in about.get_attribute("class")
        home=m.locator("nav[aria-label='Quick navigation'] a[href='/']")
        assert home.get_attribute("aria-current") is None
    c("Current page tab is marked and highlighted", active)

    def links():
        m.goto(B+"/",wait_until="load"); m.wait_for_timeout(800)
        hrefs=m.eval_on_selector_all("nav[aria-label='Quick navigation'] a","e=>e.map(x=>x.getAttribute('href'))")
        assert hrefs==["/","/request-consultation","https://wa.me/919772013999","tel:+919772013999"], hrefs
        for h in [x for x in hrefs if x.startswith("/")]:
            assert m.request.get(B+h).status==200, h
    c("Tab destinations are correct and resolve", links)

    def no_overlap():
        m.goto(B+"/",wait_until="load")
        for y in range(0,12000,700): m.evaluate(f"window.scrollTo(0,{y})"); m.wait_for_timeout(70)
        m.evaluate("window.scrollTo(0,document.body.scrollHeight)"); m.wait_for_timeout(900)
        r=m.evaluate("""()=>{const bar=document.querySelector("nav[aria-label='Quick navigation']").getBoundingClientRect();
          const last=document.querySelector('footer > div:last-child p').getBoundingClientRect();
          const wa=document.querySelector('a[href*="wa.me"]').getBoundingClientRect();
          return {barTop:bar.top, footerBottom:last.bottom, waBottom:wa.bottom, overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth}}""")
        assert r["overflow"]==0, r
        assert r["footerBottom"] <= r["barTop"]+1, f"footer hidden behind bar: {r}"
        assert r["waBottom"] <= r["barTop"]+1, f"WhatsApp button overlaps bar: {r}"
    c("Footer content and WhatsApp button clear the bar; no overflow", no_overlap)

    def one_floating():
        n=m.locator("a[href^='tel:']").count()
        vis=m.eval_on_selector_all("div.fixed a","e=>e.filter(x=>x.offsetParent!==null).map(x=>x.getAttribute('href'))")
        assert all("tel:" not in (v or "") for v in vis), f"duplicate floating call button on phone: {vis}"
    c("No duplicate floating call button on phones", one_floating)

    d=b.new_page(viewport={"width":1440,"height":900})
    d.goto(B+"/",wait_until="load"); d.wait_for_timeout(900)
    def desktop():
        assert d.locator("nav[aria-label='Quick navigation']").count()==1
        assert not d.locator("nav[aria-label='Quick navigation']").is_visible(), "bar should be hidden on desktop"
        assert d.locator("div.fixed a[href^='tel:']").is_visible(), "desktop call button missing"
    c("Bar hidden on desktop; desktop call button intact", desktop)

    t=b.new_page(viewport={"width":768,"height":1024})
    t.goto(B+"/",wait_until="load"); t.wait_for_timeout(800)
    def tablet():
        assert not t.locator("nav[aria-label='Quick navigation']").is_visible()
    c("Bar hidden at 768 tablet (hamburger + header Contact available)", tablet)
    b.close()
for r in res: print(*r)
