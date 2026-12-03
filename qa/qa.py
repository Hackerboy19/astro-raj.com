"""QA for the Astro Raj build: crawl every route, check links/status/console errors, overflow at 6 viewports, screenshots."""
import json, re, sys, os
from urllib.parse import urljoin, urlparse
from playwright.sync_api import sync_playwright

BASE = "http://localhost:3100"
OUT = "/home/claude/qa/out"
os.makedirs(OUT, exist_ok=True)
VIEWPORTS = [(1440, 900), (1366, 768), (768, 1024), (390, 844), (375, 812), (360, 800)]

report = {"pages": {}, "links": {}, "overflow": [], "console": [], "anchors": []}

with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    errors = []
    page.on("console", lambda m: m.type == "error" and errors.append(m.text))
    page.on("pageerror", lambda e: errors.append(str(e)))

    sm = page.request.get(BASE + "/sitemap.xml").text()
    routes = [urlparse(u).path or "/" for u in re.findall(r"<loc>(.*?)</loc>", sm)]
    routes += ["/contact", "/does-not-exist"]
    links = set()
    for r in routes:
        errors.clear()
        resp = page.goto(BASE + r, wait_until="load", timeout=90000)
        status = resp.status if resp else None
        hrefs = page.eval_on_selector_all("a[href]", "els => els.map(e => e.getAttribute('href'))")
        bad_href = [h for h in hrefs if h in ("", "#") or h.startswith("javascript")]
        imgs_broken = page.eval_on_selector_all("img", "els => els.filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src)")
        h1 = page.eval_on_selector_all("h1", "els => els.length")
        for h in hrefs:
            if h.startswith("/") or h.startswith(BASE):
                links.add(urljoin(BASE, h).split("#")[0])
            if h.startswith("#") and len(h) > 1:
                report["anchors"].append((r, h))
        report["pages"][r] = {"status": status, "badHref": bad_href, "brokenImgs": imgs_broken, "h1": h1, "errors": list(errors)}

    for l in sorted(links):
        rr = page.request.get(l, max_redirects=0)
        report["links"][l] = rr.status

    # Responsive overflow + screenshots
    shots = ["/", "/services/career-astrology", "/payment", "/contact", "/predictions"]
    for (w, h) in VIEWPORTS:
        page.set_viewport_size({"width": w, "height": h})
        for r in routes[:]:
            if r == "/does-not-exist":
                continue
            page.goto(BASE + r, wait_until="domcontentloaded")
            ov = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            if ov > 0:
                wide = page.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1).slice(0,3).map(e => e.tagName + '.' + (e.className||'').toString().slice(0,60))""")
                report["overflow"].append((w, r, ov, wide))
        for r in shots:
            page.goto(BASE + r, wait_until="load", timeout=90000)
            page.wait_for_timeout(1800)
            page.screenshot(path=f"{OUT}/{w}x{h}{r.replace('/', '_') or '_home'}.png", full_page=False)
    b.close()

json.dump(report, open(f"{OUT}/report.json", "w"), indent=1)
bad_status = {r: v["status"] for r, v in report["pages"].items() if v["status"] != 200}
print("routes:", len(report["pages"]), "non-200:", bad_status)
print("pages with console errors:", {r: v["errors"][:2] for r, v in report["pages"].items() if v["errors"]})
print("bad hrefs:", {r: v["badHref"] for r, v in report["pages"].items() if v["badHref"]})
print("broken imgs:", {r: v["brokenImgs"] for r, v in report["pages"].items() if v["brokenImgs"]})
print("h1 != 1:", {r: v["h1"] for r, v in report["pages"].items() if v["h1"] != 1})
print("internal links:", len(report["links"]), "non-200:", {k: v for k, v in report["links"].items() if v != 200})
print("overflow:", report["overflow"][:20])
print("anchors:", report["anchors"][:10])
