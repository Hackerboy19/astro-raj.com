from playwright.sync_api import sync_playwright
B="http://localhost:3100"
res=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h,mob in [(1920,1080,False),(1440,900,False),(1366,768,False),(768,1024,False),(390,844,True),(360,800,True)]:
        pg=b.new_page(viewport={"width":w,"height":h},is_mobile=mob,has_touch=mob)
        pg.goto(B+"/",wait_until="load")
        for y in range(0,11000,700): pg.evaluate(f"window.scrollTo(0,{y})"); pg.wait_for_timeout(80)
        pg.wait_for_timeout(1000)
        m=pg.evaluate("""()=>{const f=document.querySelector('footer');const g=f.querySelector('footer > div');
          const gr=g.getBoundingClientRect();const kids=[...g.children];
          const rows=new Set(kids.map(c=>Math.round(c.getBoundingClientRect().top)));
          const pr=parseFloat(getComputedStyle(g).paddingRight);
          const right=Math.max(...kids.map(c=>c.getBoundingClientRect().right));
          return {vw:innerWidth, gridW:Math.round(gr.width), rows:rows.size, kids:kids.length,
                  rightGap:Math.round(gr.right-pr-right), footerH:Math.round(f.getBoundingClientRect().height),
                  overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,
                  headerW:Math.round(document.querySelector('header > div').getBoundingClientRect().width),
                  minFont:Math.min(...[...f.querySelectorAll('a,p,li,h2')].map(e=>parseFloat(getComputedStyle(e).fontSize)))}}""")
        ok = m["overflow"]==0 and m["rightGap"]<40 and m["minFont"]>=12.5
        res.append((w, m, ok))
        print(("PASS" if ok else "FAIL"), w, m)
        f=pg.locator("footer"); f.scroll_into_view_if_needed(); pg.wait_for_timeout(500)
        f.screenshot(path=f"/home/claude/design/_footer-after-{w}.png")
        pg.close()
    # mobile accordion behaviour + touch targets
    pg=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    pg.goto(B+"/",wait_until="load")
    pg.locator("footer").scroll_into_view_if_needed(); pg.wait_for_timeout(1200)
    btn=pg.locator("footer button[aria-expanded]").first
    assert btn.get_attribute("aria-expanded")=="false", "accordion should start closed on phones"
    panel_id=btn.get_attribute("aria-controls")
    assert pg.locator(f"#{panel_id}").count()==1
    assert not pg.locator(f"#{panel_id}").is_visible(), "panel visible while collapsed"
    assert btn.bounding_box()["height"]>=44, btn.bounding_box()["height"]
    btn.click(); pg.wait_for_timeout(500)
    assert btn.get_attribute("aria-expanded")=="true"
    assert pg.locator(f"#{panel_id}").is_visible(), "panel not shown after expanding"
    link=pg.locator(f"#{panel_id} a").first
    assert link.bounding_box()["height"]>=44, link.bounding_box()["height"]
    print("PASS mobile accordion: starts closed, expands, 44px+ touch targets")
    # every footer link resolves
    hrefs=pg.eval_on_selector_all("footer a[href^='/']","e=>[...new Set(e.map(x=>x.getAttribute('href')))]")
    bad=[h for h in hrefs if pg.request.get(B+h).status!=200]
    assert not bad, bad
    print(f"PASS all {len(hrefs)} internal footer links resolve")
    ext=pg.eval_on_selector_all("footer a[href^='http']","e=>e.map(x=>({h:x.getAttribute('href'),t:x.getAttribute('target'),r:x.getAttribute('rel')}))")
    assert all(e["t"]=="_blank" and "noopener" in (e["r"] or "") for e in ext), ext
    print(f"PASS all {len(ext)} social links open safely in a new tab")
    b.close()
print("ALL FOOTER WIDTHS PASS" if all(r[2] for r in res) else "SOME WIDTHS FAILED")
