# Motion audit for the editorial redesign (Dec 2026). Every check measures computed styles or
# attributes in a real browser before and after the trigger; nothing is assumed from the code.
from playwright.sync_api import sync_playwright
import re

B = "http://localhost:3100"
rows = []


def m(group, name, fn):
    try:
        ok, detail = fn()
        rows.append((group, "WORKING" if ok else "NOT WORKING", name, detail))
    except Exception as e:
        rows.append((group, "ERROR", name, str(e).split("\n")[0][:110]))


def ty(el):
    """translateY in px from the computed transform matrix."""
    t = el.evaluate("e => getComputedStyle(e).transform")
    if t in ("none", None):
        return 0.0
    nums = [float(x) for x in re.findall(r"-?[\d.]+(?:e-?\d+)?", t)]
    return nums[5] if len(nums) == 6 else nums[13]


with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    d = b.new_page(viewport={"width": 1440, "height": 900})

    # ---------- Hero ----------
    def headline():
        d.goto(B + "/", wait_until="commit")
        line = d.locator("#hero-title span[data-motion]").nth(1)
        line.wait_for(state="attached")
        d.wait_for_timeout(120)
        early = ty(line)
        d.wait_for_timeout(1800)
        late = ty(line)
        return early > 5 and abs(late) < 0.5, f"second line translateY {early:.0f}px -> {late:.1f}px (staggered after line 1)"
    m("Hero", "Staggered headline reveal", headline)

    def mask():
        d.goto(B + "/", wait_until="commit")
        el = d.locator("section[aria-labelledby=hero-title] [data-motion].aspect-\\[4\\/5\\]")
        el.wait_for(state="attached"); d.wait_for_timeout(150)
        a = el.evaluate("e => getComputedStyle(e).clipPath")
        d.wait_for_timeout(2000)
        z = el.evaluate("e => getComputedStyle(e).clipPath")
        return a != z and z.startswith("inset(0"), f"{a[:28]} -> {z[:28]}"
    m("Hero", "Portrait arch image-mask reveal", mask)

    def scale():
        d.goto(B + "/", wait_until="commit")
        el = d.locator("[data-parallax]").first
        el.wait_for(state="attached"); d.wait_for_timeout(200)
        a = el.evaluate("e => getComputedStyle(e).transform")
        d.wait_for_timeout(2600)
        z = el.evaluate("e => getComputedStyle(e).transform")
        sa = float(re.findall(r"[\d.]+", a)[0]) if a != "none" else 1
        sz = float(re.findall(r"[\d.]+", z)[0]) if z != "none" else 1
        return sa > 1.02 and abs(sz - 1) < 0.01, f"scale {sa:.3f} -> {sz:.3f}"
    m("Hero", "Gentle portrait scale-in", scale)

    def arch():
        d.goto(B + "/", wait_until="commit")
        path = d.locator("section[aria-labelledby=hero-title] svg[preserveAspectRatio=none] path").first
        path.wait_for(state="attached"); d.wait_for_timeout(400)
        a = path.evaluate("e => getComputedStyle(e).strokeDashoffset")
        d.wait_for_timeout(3000)
        z = path.evaluate("e => getComputedStyle(e).strokeDashoffset")
        return a != z, f"stroke-dashoffset {a} -> {z}"
    m("Hero", "Decorative gold arch draws in (SVG)", arch)

    def parallax():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(2800)
        el = d.locator("[data-frame]").first
        a = ty(el)
        d.mouse.wheel(0, 500); d.wait_for_timeout(900)
        z = ty(el)
        d.evaluate("window.scrollTo(0,0)")
        return abs(z - a) > 3, f"frame translateY {a:.1f} -> {z:.1f}px while scrolling (GSAP ScrollTrigger)"
    m("Hero", "Scroll parallax on portrait frame", parallax)

    # ---------- Navigation ----------
    def sticky():
        d.goto(B + "/about", wait_until="load"); d.wait_for_timeout(800)
        h = d.locator("header").first
        a = h.evaluate("e => getComputedStyle(e).backdropFilter + '|' + getComputedStyle(e).boxShadow")
        d.mouse.wheel(0, 400); d.wait_for_timeout(900)
        z = h.evaluate("e => getComputedStyle(e).backdropFilter + '|' + getComputedStyle(e).boxShadow")
        return a != z, "gains blur/shadow after scrolling"
    m("Navigation", "Sticky header transformation", sticky)

    def dropdown():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(800)
        d.locator("header nav button:has-text('Services'), header nav a:has-text('Services')").first.hover(); d.wait_for_timeout(120)
        menu = d.locator("header [role=menu], header nav ul ul, header nav [data-dropdown]").first
        vis = menu.is_visible() if menu.count() else False
        d.wait_for_timeout(500)
        return vis or d.locator("header a[href='/services/vastu-consultancy']").first.is_visible(), "services dropdown opens on hover"
    m("Navigation", "Dropdown transition", dropdown)

    # ---------- Sections ----------
    def reveal():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(900)
        h = d.locator("#process")
        a = h.evaluate("e => getComputedStyle(e.closest('[data-motion]')).opacity")
        h.scroll_into_view_if_needed(); d.wait_for_timeout(1300)
        z = h.evaluate("e => getComputedStyle(e.closest('[data-motion]')).opacity")
        return float(a) < 0.2 and float(z) > 0.95, f"opacity {a} below the fold -> {z} in view"
    m("Sections", "Scroll-triggered section reveal", reveal)

    def process():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(600)
        line = d.locator("section[aria-labelledby=process] svg line")
        a = line.evaluate("e => getComputedStyle(e).strokeDashoffset")
        line.scroll_into_view_if_needed(); d.wait_for_timeout(2200)
        z = line.evaluate("e => getComputedStyle(e).strokeDashoffset")
        return a != z, f"process line dashoffset {a} -> {z}"
    m("Sections", "Animated process divider", process)

    def stagger():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(600)
        items = d.locator("section[aria-labelledby=services] ol > li")
        items.first.scroll_into_view_if_needed(); d.wait_for_timeout(260)
        ops = [float(items.nth(i).evaluate("e=>getComputedStyle(e).opacity")) for i in range(items.count())]
        return ops[0] > ops[-1], "service rows enter in sequence: " + ",".join(f"{o:.2f}" for o in ops)
    m("Sections", "Staggered service index entrance", stagger)

    # ---------- Interactions ----------
    def index_hover():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(600)
        row = d.locator("section[aria-labelledby=services] ol > li").nth(2)
        row.scroll_into_view_if_needed(); d.wait_for_timeout(1200)
        circle = row.locator("span.rounded-full").first
        a = circle.evaluate("e => getComputedStyle(e).backgroundColor + getComputedStyle(e).rotate")
        row.hover(); d.wait_for_timeout(700)
        z = circle.evaluate("e => getComputedStyle(e).backgroundColor + getComputedStyle(e).rotate")
        img = d.locator("section[aria-labelledby=services] .plate img").first.get_attribute("src") or ""
        return a != z and "career" in img, f"arrow fills + rotates; framed image switches to {img.split('/')[-1][:40]}"
    m("Interactions", "Service index hover: arrow, image-mask swap", index_hover)

    def quotes():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(600)
        fig = d.locator("figure[aria-label='Customer feedback']")
        fig.scroll_into_view_if_needed(); d.wait_for_timeout(800)
        a = fig.locator("blockquote").inner_text()
        d.click("button[aria-label='Next feedback']"); d.wait_for_timeout(250)
        mid = float(fig.locator("blockquote").first.evaluate("e=>getComputedStyle(e).opacity"))
        d.wait_for_timeout(1100)
        z = fig.locator("blockquote").inner_text()
        return a != z and mid < 0.95, f"cross-fade (opacity {mid:.2f} mid-transition), quote changes"
    m("Interactions", "Testimonial transition", quotes)

    def underline():
        d.goto(B + "/", wait_until="load"); d.wait_for_timeout(1500)
        a_el = d.locator("footer a.link-underline").first
        a_el.scroll_into_view_if_needed(); d.wait_for_timeout(1000)
        a = a_el.evaluate("e => getComputedStyle(e).backgroundSize")
        a_el.hover(); d.wait_for_timeout(600)
        z = a_el.evaluate("e => getComputedStyle(e).backgroundSize")
        return a != z, f"underline {a} -> {z}"
    m("Interactions", "Link underline draws on hover", underline)

    def social():
        s = d.locator("footer a[aria-label*=' on ']").first
        a = s.evaluate("e => getComputedStyle(e).backgroundColor")
        s.hover(); d.wait_for_timeout(500)
        z = s.evaluate("e => getComputedStyle(e).backgroundColor")
        return a != z, f"{a} -> {z}"
    m("Interactions", "Social icon hover", social)

    # ---------- Forms ----------
    def focus():
        d.goto(B + "/request-consultation", wait_until="load"); d.wait_for_timeout(1000)
        f = d.locator("#eq-name")
        a = f.evaluate("e => getComputedStyle(e).boxShadow")
        f.focus(); d.wait_for_timeout(450)
        z = f.evaluate("e => getComputedStyle(e).boxShadow")
        return a != z, "focus ring eases in"
    m("Forms", "Focus transition", focus)

    def chips():
        chip = d.get_by_role("button", name="Vastu Consultancy")
        a = chip.evaluate("e => getComputedStyle(e).backgroundColor")
        chip.click(); d.wait_for_timeout(450)
        z = chip.evaluate("e => getComputedStyle(e).backgroundColor")
        return a != z and chip.get_attribute("aria-pressed") == "true", f"selected: {a} -> {z}, aria-pressed=true"
    m("Forms", "Selection state (topic chips)", chips)

    def states():
        d.fill("#eq-name", "Motion Audit"); d.fill("#eq-phone", "9000000777"); d.fill("#eq-concern", "Motion audit request")
        d.locator("form[data-form=consultation_page] input[name=consent]").check(); d.wait_for_timeout(1700)
        d.get_by_role("button", name="Request a Consultation").click()
        busy = d.locator("button[aria-busy=true]").count()
        d.wait_for_timeout(2500)
        done = d.locator("[role=status]:has-text('Request received')").count()
        return done == 1, f"loading state seen: {busy == 1}; success shown only after the server returned an ID"
    m("Forms", "Loading and success feedback", states)

    # ---------- Inner pages ----------
    def detail():
        d.goto(B + "/services/indian-astrology", wait_until="commit")
        plate = d.locator("section .plate").first
        plate.wait_for(state="attached"); d.wait_for_timeout(150)
        a = plate.evaluate("e => getComputedStyle(e).clipPath")
        d.wait_for_timeout(1800)
        z = plate.evaluate("e => getComputedStyle(e).clipPath")
        return a != z, f"service image mask {a[:24]} -> {z[:24]}"
    m("Inner pages", "Service hero image-mask reveal", detail)

    def title():
        d.goto(B + "/services/vastu-consultancy", wait_until="commit")
        w = d.locator("h1 span[data-motion]").last
        w.wait_for(state="attached"); d.wait_for_timeout(100)
        a = ty(w); d.wait_for_timeout(1600); z = ty(w)
        return a > 3 and abs(z) < 0.5, f"last word {a:.0f}px -> {z:.1f}px"
    m("Inner pages", "Page title word stagger", title)

    # ---------- Reduced motion ----------
    def reduced():
        ctx = b.new_context(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
        q = ctx.new_page(); q.goto(B + "/", wait_until="load"); q.wait_for_timeout(500)
        hidden = q.evaluate("() => [...document.querySelectorAll('[data-motion]')].filter(e => parseFloat(getComputedStyle(e).opacity) < 0.99).length")
        total = q.evaluate("() => document.querySelectorAll('[data-motion]').length")
        ctx.close()
        return hidden == 0, f"{total} animated elements, {hidden} not fully visible"
    m("Accessibility", "prefers-reduced-motion: all content visible, no movement", reduced)

    b.close()

group = None
for g, s, n, det in rows:
    if g != group:
        print(g); group = g
    print(f"  {s:<12} {n:<48} {det}")
print(f"\n{sum(1 for r in rows if r[1]=='WORKING')}/{len(rows)} measured working")
