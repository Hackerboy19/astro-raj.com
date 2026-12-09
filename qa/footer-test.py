# Footer layout and links after the editorial redesign: four groups (brand + newsletter, Explore,
# Help, Contact) and a separate copyright bar, checked at six viewports.
from playwright.sync_api import sync_playwright

B = "http://localhost:3100"
res = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for w, h, mob in [(1920, 1080, False), (1440, 900, False), (1366, 768, False), (768, 1024, False), (390, 844, True), (360, 800, True)]:
        pg = b.new_page(viewport={"width": w, "height": h}, is_mobile=mob, has_touch=mob)
        pg.goto(B + "/", wait_until="load")
        pg.locator("footer").scroll_into_view_if_needed(); pg.wait_for_timeout(1300)
        m = pg.evaluate("""() => {
          const f = document.querySelector('footer');
          const grid = f.children[1];
          const kids = [...grid.children];
          return {
            groups: kids.length,
            headings: [...f.querySelectorAll('h2')].map(h => h.textContent.trim()),
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            minFont: Math.min(...[...f.querySelectorAll('a,p,li,h2,address')].map(e => parseFloat(getComputedStyle(e).fontSize))),
            bar: !!f.querySelector(':scope > div:last-child p'),
            rows: new Set(kids.map(k => Math.round(k.getBoundingClientRect().top))).size,
            social: f.querySelectorAll("a[aria-label*=' on ']").length,
          };
        }""")
        ok = m["overflow"] == 0 and m["groups"] == 4 and m["headings"] == ["Explore", "Help", "Contact"] and m["minFont"] >= 12.5 and m["bar"] and m["social"] == 5
        if w >= 1024:
            ok = ok and m["rows"] == 1  # four balanced columns on one row
        res.append(ok)
        print(("PASS" if ok else "FAIL"), w, m)
        pg.close()

    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.goto(B + "/", wait_until="load")
    hrefs = pg.eval_on_selector_all("footer a[href^='/']", "e => [...new Set(e.map(x => x.getAttribute('href')))]")
    bad = [h for h in hrefs if pg.request.get(B + h).status != 200]
    ext = pg.eval_on_selector_all("footer a[href^='http'], footer a[href^='tel:'], footer a[href^='mailto:']", "e => e.map(x => x.getAttribute('href'))")
    ok = not bad and any(x.startswith("tel:") for x in ext) and any(x.startswith("mailto:") for x in ext) and any("wa.me" in x for x in ext)
    res.append(ok)
    print(("PASS" if ok else "FAIL"), f"{len(hrefs)} internal links resolve; phone, email and WhatsApp links present", bad)
    b.close()

print(f"\n{sum(res)}/{len(res)} passed")
