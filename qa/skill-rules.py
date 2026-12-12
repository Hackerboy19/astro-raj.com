"""Measured checks for the landing-page-design skill rules applied to the site.

Every assertion reads a computed value out of a real browser. Nothing here passes
because the code "looks right" in the source.
"""
import re
import sys
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3000"
CURVE = "cubic-bezier(0.22, 1, 0.36, 1)"
results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(f"{'PASS' if ok else 'FAIL'}  {name}" + (f"  — {detail}" if detail else ""))


def settle(page):
    page.wait_for_load_state("networkidle")
    last = 0
    for _ in range(24):
        h = page.evaluate("document.body.scrollHeight")
        page.mouse.wheel(0, 900)
        page.wait_for_timeout(180)
        if h == last:
            break
        last = h
    page.evaluate("window.scrollTo(0,0)")
    page.wait_for_timeout(400)


with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])

    # ---- B7: base curve is the default for every transition -------------------
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.goto(BASE, wait_until="domcontentloaded")
    settle(pg)

    eases = pg.evaluate(
        """() => {
      const out = {};
      for (const el of document.querySelectorAll('*')) {
        const s = getComputedStyle(el);
        if (s.transitionProperty === 'all' || s.transitionProperty === 'none') continue;
        if (parseFloat(s.transitionDuration) === 0) continue;
        // Split on commas that are not inside parentheses: cubic-bezier() holds its own.
        for (const e of s.transitionTimingFunction.split(/,(?![^(]*\\))/).map(x => x.trim()))
          out[e] = (out[e]||0)+1;
      }
      return out;
    }"""
    )
    bad = {k: v for k, v in eases.items() if k != CURVE}
    check("B7 every transition uses the base curve", not bad, f"{eases}")

    props = pg.evaluate(
        """() => {
      const banned = new Set(['top','left','right','bottom','width','height','margin','padding']);
      const hits = [];
      for (const el of document.querySelectorAll('*')) {
        const s = getComputedStyle(el);
        if (parseFloat(s.transitionDuration) === 0) continue;
        for (const p of s.transitionProperty.split(', ')) {
          if (banned.has(p) || p === 'all') hits.push(el.tagName.toLowerCase()+'.'+(el.className||'').toString().slice(0,40)+' :: '+p);
        }
      }
      return hits.slice(0, 8);
    }"""
    )
    check("B7 no transition animates a layout property", not props, "; ".join(props))

    # ---- B4: flat backgrounds -------------------------------------------------
    grads = pg.evaluate(
        """() => [...document.querySelectorAll('*')]
            .filter(el => /gradient/.test(getComputedStyle(el).backgroundImage))
            .map(el => el.tagName.toLowerCase()+'.'+(el.className||'').toString().slice(0,50))"""
    )
    check("B4 no gradient backgrounds", not grads, "; ".join(grads[:5]))

    # ---- B1: no italics, no ad-hoc font sizes --------------------------------
    its = pg.evaluate(
        """() => [...document.querySelectorAll('*')]
            .filter(el => el.children.length === 0 && el.textContent.trim()
                          && getComputedStyle(el).fontStyle === 'italic')
            .map(el => el.textContent.trim().slice(0, 40))"""
    )
    check("B1 no italic text", not its, "; ".join(its[:5]))

    SCALE = {12, 14, 16, 18, 20, 24, 30, 36, 48, 60, 72, 96, 128}
    DISPLAY = {20, 24, 29, 35, 42, 50, 60, 72, 86.4}

    def off_scale(page):
        return page.evaluate(
            """(args) => {
          const [scale, display] = args;
          const near = (v, set) => set.some(s => Math.abs(s - v) < 0.6);
          const bad = [];
          for (const el of document.querySelectorAll('body *')) {
            if (!el.children.length === false) {}
            if (el.children.length || !el.textContent.trim()) continue;
            const s = getComputedStyle(el);
            const px = parseFloat(s.fontSize);
            const serif = /Cormorant|Playfair/.test(s.fontFamily);
            const ok = serif ? (near(px, display) || (px < 20 && near(px, scale))) : near(px, scale);
            if (!ok) bad.push((serif?'display ':'sans ')+px+'px :: '+el.textContent.trim().slice(0,28));
          }
          return [...new Set(bad)];
        }""",
            [sorted(SCALE), sorted(DISPLAY)],
        )

    bad_sizes = off_scale(pg)
    check("B1 every font size lands on a named step", not bad_sizes, "; ".join(bad_sizes[:6]))

    # ---- B1: orphan control ---------------------------------------------------
    head_wrap = pg.evaluate("getComputedStyle(document.querySelector('h1')).textWrap")
    pr = b.new_page(viewport={"width": 1440, "height": 900})
    pr.goto(BASE + "/about", wait_until="domcontentloaded")
    pr.wait_for_load_state("networkidle")
    prose_wrap = pr.evaluate("getComputedStyle(document.querySelector('.prose-vedic')).textWrap")
    pr.close()
    check("B1 headings balance, body pretty", head_wrap == "balance" and prose_wrap == "pretty",
          f"h1={head_wrap} prose={prose_wrap}")

    # ---- B5: hero caps --------------------------------------------------------
    hero = pg.evaluate(
        """() => {
      const h = document.querySelector('h1');
      return { w: Math.round(h.getBoundingClientRect().width), max: getComputedStyle(h).maxWidth };
    }"""
    )
    check("B5 hero heading capped at 680px", hero["w"] <= 681, str(hero))

    # ---- B11: tagline reveal lights word by word -----------------------------
    pg.evaluate("window.scrollTo(0,0)")
    pg.wait_for_timeout(300)
    # Sample mid-reveal: the proof is a colour gradient across the words at one instant,
    # not the finished state. Then confirm it completes.
    # Instant scrolling, so the sample lands at a known point in the sequence.
    pg.evaluate("document.documentElement.style.scrollBehavior = 'auto'")
    pg.locator(".tagline-reveal").scroll_into_view_if_needed()
    pg.wait_for_timeout(240)
    mid = pg.evaluate(
        """() => {
      const w = [...document.querySelectorAll('.tagline-word')];
      return { total: w.length, colours: w.map(x => getComputedStyle(x).color) };
    }"""
    )
    distinct = len(set(mid["colours"]))
    check("B11 words light one at a time (gradient mid-reveal)", mid["total"] >= 8 and distinct > 1,
          f"{mid['total']} words, {distinct} distinct colours mid-reveal")

    pg.wait_for_timeout(1600)
    done = pg.evaluate(
        """() => { const w = [...document.querySelectorAll('.tagline-word')];
                   return { lit: w.filter(x => x.classList.contains('is-lit')).length, total: w.length,
                            colours: [...new Set(w.map(x => getComputedStyle(x).color))] }; }"""
    )
    check("B11 reveal completes to the full text colour",
          done["lit"] == done["total"] and done["colours"] == ["rgb(56, 41, 31)"], str(done))

    # reduced motion: full colour immediately
    rm = b.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
    rm.goto(BASE, wait_until="domcontentloaded")
    settle(rm)
    rm.locator(".tagline-reveal").scroll_into_view_if_needed()
    rm.wait_for_timeout(500)
    rmcols = rm.evaluate(
        "[...new Set([...document.querySelectorAll('.tagline-word')].map(x => getComputedStyle(x).color))]"
    )
    check("B11 reduced motion shows the final text at once", len(rmcols) == 1, str(rmcols))
    rm.close()

    # ---- B10: 390px, no overflow, CTA in first screen -------------------------
    m = b.new_page(viewport={"width": 390, "height": 844})
    m.goto(BASE, wait_until="domcontentloaded")
    settle(m)
    ov = m.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    check("B10 no horizontal overflow at 390px", ov <= 0, f"overflow={ov}px")
    m.evaluate("window.scrollTo(0,0)")
    m.wait_for_timeout(300)
    cta = m.evaluate(
        """() => { const r = document.querySelector('a.btn-primary').getBoundingClientRect();
                   return { top: Math.round(r.top), inside: r.top < window.innerHeight }; }"""
    )
    check("B10 primary action visible in the first screen at 390px", cta["inside"], str(cta))
    m.close()

    # ---- B7 menu icon morph (transforms only) --------------------------------
    mm = b.new_page(viewport={"width": 390, "height": 844})
    mm.goto(BASE, wait_until="domcontentloaded")
    mm.wait_for_load_state("networkidle")
    before = mm.evaluate(
        """() => [...document.querySelectorAll('button[aria-label="Menu"] span span')].map(s => getComputedStyle(s).translate)"""
    )
    mm.locator('button[aria-label="Menu"]').click()
    mm.wait_for_timeout(600)
    after = mm.evaluate(
        """() => [...document.querySelectorAll('button[aria-label="Menu"] span span')].map(s => [getComputedStyle(s).rotate, getComputedStyle(s).translate, getComputedStyle(s).top])"""
    )
    tops = {a[2] for a in after}
    check("B7 menu icon morphs with transforms, not top", before != [a[1] for a in after] and len(tops) == 1, f"{before} -> {after}")
    mm.close()

    # ---- B9: press feedback (own page: a press on a link can navigate) -------
    bp = b.new_page(viewport={"width": 1440, "height": 900})
    bp.goto(BASE, wait_until="domcontentloaded")
    bp.wait_for_load_state("networkidle")
    # The primary CTA is a link, so swallow the click or the press navigates away.
    bp.evaluate("document.addEventListener('click', e => e.preventDefault(), true)")
    btn = bp.locator("a.btn-primary").first
    btn.scroll_into_view_if_needed()
    box = bp.evaluate(
        """() => {
      const el = document.querySelector('a.btn-primary');
      const r = el.getBoundingClientRect();
      return [r.x + r.width/2, r.y + r.height/2];
    }"""
    )
    bp.mouse.move(box[0], box[1])
    bp.wait_for_timeout(350)
    bp.mouse.down()
    bp.wait_for_timeout(260)
    pressed = bp.evaluate("getComputedStyle(document.querySelector('a.btn-primary')).scale")
    bp.mouse.up()
    check("B9 primary button has an active press state", pressed not in ("none", "1", "", None), f"scale={pressed}")

    bp.close()

    pg.close()
    b.close()

fails = [r for r in results if not r[1]]
print(f"\n{len(results) - len(fails)}/{len(results)} passed")
sys.exit(1 if fails else 0)
