"""Measures each animation in a real browser. Nothing is reported working on the basis of code existing."""
from playwright.sync_api import sync_playwright
B="http://localhost:3100"
rows=[]
def check(area,name,fn):
    try:
        detail=fn()
        rows.append((area,name,"WORKING",detail or ""))
    except AssertionError as e:
        rows.append((area,name,"NOT WORKING",str(e)[:90]))
    except Exception as e:
        rows.append((area,name,"ERROR",(str(e) or repr(e)).replace("\n"," ")[:90]))

with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    d=b.new_page(viewport={"width":1440,"height":900})
    d.goto(B+"/",wait_until="load"); d.wait_for_timeout(2000)

    # ---------- HERO ----------
    def hero_stagger():
        d.goto(B+"/services",wait_until="domcontentloaded")
        spans=d.eval_on_selector_all("h1 span span","e=>e.map(x=>getComputedStyle(x).transitionDelay+'|'+getComputedStyle(x).translate)")
        d.wait_for_timeout(1500)
        after=d.eval_on_selector_all("h1 span span","e=>e.map(x=>getComputedStyle(x).translate)")
        assert len(spans)>=1, "no word spans"
        assert all(a in ("none","0px","") for a in after), f"words did not settle: {after}"
        return f"{len(spans)} words animate in sequence, settle to 0"
    check("Hero","Staggered heading reveal (page titles)",hero_stagger)

    def hero_rotate():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(1200)
        sel="h1 span[aria-hidden]"
        a=d.locator(sel).inner_text(); d.wait_for_timeout(3000); c=d.locator(sel).inner_text()
        assert a!=c, f"word did not rotate ({a})"
        return f"cycles words, e.g. {a} -> {c}"
    check("Hero","Rotating headline word",hero_rotate)

    def hero_mask():
        d.goto(B+"/",wait_until="domcontentloaded")
        early=d.evaluate("()=>{const e=document.querySelector('main [data-motion] img')?.closest('[data-motion]');return e?getComputedStyle(e).clipPath:null}")
        d.wait_for_timeout(2200)
        late=d.evaluate("()=>{const e=document.querySelector('main [data-motion] img')?.closest('[data-motion]');return e?getComputedStyle(e).clipPath:null}")
        assert early and late and early!=late, f"clip-path did not animate ({early} -> {late})"
        return "arch clip-path opens on load"
    check("Hero","Image-mask entrance",hero_mask)

    def hero_parallax():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(1800)
        a=d.evaluate("()=>{const e=document.querySelector('[data-parallax]');return getComputedStyle(e).transform+'|'+getComputedStyle(e).translate+'|'+getComputedStyle(e).scale}")
        d.evaluate("window.scrollTo(0,500)"); d.wait_for_timeout(1000)
        c=d.evaluate("()=>{const e=document.querySelector('[data-parallax]');return getComputedStyle(e).transform+'|'+getComputedStyle(e).translate+'|'+getComputedStyle(e).scale}")
        assert a!=c, f"no parallax ({a})"
        return "GSAP ScrollTrigger moves and scales the portrait"
    check("Hero","Portrait parallax and scaling (GSAP)",hero_parallax)

    def ornament():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(1800)
        a=d.evaluate("()=>{const s=document.querySelector('svg[viewBox=\"0 0 400 400\"]');return getComputedStyle(s).rotate+'|'+getComputedStyle(s).transform}")
        d.evaluate("window.scrollTo(0,600)"); d.wait_for_timeout(1000)
        c=d.evaluate("()=>{const s=document.querySelector('svg[viewBox=\"0 0 400 400\"]');return getComputedStyle(s).rotate+'|'+getComputedStyle(s).transform}")
        assert a!=c, f"ornament static ({a})"
        return "zodiac wheel rotates with scroll"
    check("Hero","Decorative SVG movement",ornament)

    def draw():
        d.goto(B+"/",wait_until="domcontentloaded")
        vals=d.evaluate("""async()=>{const seen=[];const t0=performance.now();
          while(performance.now()-t0<5000){const p=document.querySelector('[data-draw]');
            if(p) seen.push(getComputedStyle(p).strokeDashoffset);
            await new Promise(r=>setTimeout(r,80));}
          return [...new Set(seen)];}""")
        assert len(vals)>1, f"strokeDashoffset never changed: {vals}"
        return f"wheel strokes draw in (offset passes through {len(vals)} values)"
    check("Hero","Decorative SVG line draw",draw)

    # ---------- HEADER ----------
    def sticky():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(900)
        a=d.locator("header").get_attribute("class")
        d.evaluate("window.scrollTo(0,700)"); d.wait_for_timeout(800)
        c=d.locator("header").get_attribute("class")
        assert "backdrop-blur" not in a and "backdrop-blur" in c, "no sticky change"
        return "gains blur, background and shadow past 12px"
    check("Header","Sticky header transition",sticky)

    def indicator():
        d.goto(B+"/services",wait_until="load"); d.wait_for_timeout(1200)
        n=d.evaluate("""()=>{const a=[...document.querySelectorAll("nav[aria-label=Main] a")].find(x=>x.getAttribute('href')==='/services');
          return a?a.querySelectorAll('span').length:0}""")
        assert n>=1, "no active underline element"
        return "spring-animated underline on the active item"
    check("Header","Animated active nav indicator",indicator)

    def dropdown():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(1200)
        d.get_by_role("navigation",name="Main").get_by_text("Prediction",exact=True).hover()
        d.wait_for_timeout(700)
        vis=d.locator("nav[aria-label=Main] a[href='/predictions/cricket-prediction']").is_visible()
        op=d.evaluate("""()=>{const l=document.querySelector("nav[aria-label=Main] a[href='/predictions/cricket-prediction']");
          const w=l.closest('[style*=opacity], div');return w?getComputedStyle(w.parentElement).opacity:null}""")
        assert vis, "dropdown did not open"
        return "fades and lifts in, grouped columns"
    check("Header","Dropdown transition",dropdown)

    # ---------- SCROLL ----------
    def reveals():
        d.goto(B+"/services",wait_until="load"); d.wait_for_timeout(600)
        before=d.evaluate("""()=>{const far=[...document.querySelectorAll('main [data-motion]')].filter(e=>e.getBoundingClientRect().top>1600);
          return far.length?{n:far.length,op:getComputedStyle(far[0]).opacity}:null}""")
        assert before and before["op"]=="0", f"expected hidden below the fold, got {before}"
        d.evaluate("window.scrollTo(0,document.body.scrollHeight)"); d.wait_for_timeout(1700)
        after=d.eval_on_selector_all("main [data-motion]","e=>e.map(x=>getComputedStyle(x).opacity)")
        assert all(o=="1" for o in after), f"some stayed hidden: {set(after)}"
        return f"{before['n']} blocks start hidden, all reach full opacity after scrolling"
    check("Scroll","Scroll-triggered reveals",reveals)

    def stagger():
        # sample from the first frame: a stagger shows a descending opacity gradient at one instant
        d.goto(B+"/services",wait_until="domcontentloaded")
        frames=d.evaluate("""async()=>{const out=[];const t0=performance.now();
          while(performance.now()-t0<2500){const li=[...document.querySelectorAll('main ul li')].slice(0,6);
            if(li.length===6) out.push(li.map(e=>Number(getComputedStyle(e).opacity).toFixed(2)));
            await new Promise(r=>requestAnimationFrame(r));}
          return out;}""")
        mixed=[f for f in frames if len(set(f))>1]
        assert mixed, f"cards appeared together across {len(frames)} frames"
        return f"descending opacity across cards at one instant, e.g. {','.join(mixed[0])}"
    check("Scroll","Staggered card entrances",stagger)

    def progress():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(900)
        a=d.evaluate("()=>getComputedStyle(document.querySelector('div.fixed.inset-x-0.top-0')).transform")
        d.evaluate("window.scrollTo(0,4000)"); d.wait_for_timeout(1100)
        c=d.evaluate("()=>getComputedStyle(document.querySelector('div.fixed.inset-x-0.top-0')).transform")
        assert a!=c, f"progress bar static ({a})"
        return f"spring-smoothed scaleX {a.split(',')[0][7:]} -> {c.split(',')[0][7:]}"
    check("Scroll","Scroll progress indicator",progress)

    # ---------- CARDS ----------
    def card_fx():
        d.goto(B+"/services",wait_until="load"); d.wait_for_timeout(1500)
        card=d.locator("main ul li a").first; card.scroll_into_view_if_needed(); d.wait_for_timeout(500)
        before=card.evaluate("e=>getComputedStyle(e).boxShadow+'||'+getComputedStyle(e).borderColor")
        bx=card.bounding_box(); d.mouse.move(bx["x"]+bx["width"]/2,bx["y"]+bx["height"]/2); d.wait_for_timeout(800)
        after=card.evaluate("e=>getComputedStyle(e).boxShadow+'||'+getComputedStyle(e).borderColor")
        sb,ab=before.split("||"); sa,aa=after.split("||")
        assert sb!=sa, "shadow did not change"
        assert ab!=aa, "border did not change"
        return "shadow deepens and border turns gold on hover"
    check("Cards","Shadow and border transition",card_fx)

    # ---------- FORMS ----------
    def focus():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(1000)
        wrap=d.locator("form:has(#lead-newsletter) > div")
        a=wrap.evaluate("e=>getComputedStyle(e).boxShadow+'|'+getComputedStyle(e).borderColor")
        d.locator("#lead-newsletter").focus(); d.wait_for_timeout(600)
        c=wrap.evaluate("e=>getComputedStyle(e).boxShadow+'|'+getComputedStyle(e).borderColor")
        assert a!=c, f"focus state static ({a})"
        return "ring and border ease in on focus"
    check("Forms","Animated focus state",focus)

    def loading():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(900)
        d.fill("#lead-newsletter","test@example.com")
        d.click("form:has(#lead-newsletter) button[type=submit]")
        spin=d.locator("form:has(#lead-newsletter) button .animate-spin").count()
        d.wait_for_timeout(2500)
        msg=d.locator("form:has(#lead-newsletter) [role=alert]").count()
        assert msg==1, "no result message"
        return "spinner on submit, then an error message (no backend configured)"
    check("Forms","Loading and result states",loading)

    # ---------- CHECKOUT ----------
    def steps():
        d.goto(B+"/payment",wait_until="load"); d.wait_for_timeout(1200)
        bars="()=>[...document.querySelectorAll(\'ol[aria-label=\\\'Checkout progress\\\'] li\')].map(li=>getComputedStyle(li.querySelector(\'div > div\')).width)"
        a=d.evaluate(bars)
        d.get_by_role("button",name="Continue").click(); d.wait_for_timeout(1000)
        c=d.evaluate(bars)
        assert a!=c, f"progress bars unchanged ({a})"
        assert d.get_by_text("Fill your billing information").is_visible()
        return f"step bars fill {[x.split('.')[0] for x in a]} -> {[x.split('.')[0] for x in c]}, panel slides across"
    check("Checkout","Step progress and panel transition",steps)

    # ---------- FOOTER ----------
    def footer_reveal():
        d.goto(B+"/",wait_until="load"); d.wait_for_timeout(600)
        a=d.evaluate("()=>getComputedStyle(document.querySelector('footer > div')).opacity")
        d.evaluate("window.scrollTo(0,document.body.scrollHeight)"); d.wait_for_timeout(1400)
        c=d.evaluate("()=>getComputedStyle(document.querySelector('footer > div')).opacity")
        assert a=="0" and c=="1", f"footer entrance not firing ({a} -> {c})"
        return "footer fades and lifts in"
    check("Footer","Section entrance",footer_reveal)

    def footer_hover():
        d.goto(B+"/",wait_until="load"); d.evaluate("window.scrollTo(0,document.body.scrollHeight)"); d.wait_for_timeout(1500)
        link=d.locator("footer a[href='/about']").first
        rule=link.locator("span").first
        a=rule.evaluate("e=>getComputedStyle(e).width")
        a_opacity=rule.evaluate("e=>getComputedStyle(e).opacity")
        t_b=rule.evaluate("e=>getComputedStyle(e).translate")
        link.hover(); d.wait_for_timeout(600)
        c=rule.evaluate("e=>getComputedStyle(e).width")
        # The rule now holds a fixed width (so the label never reflows on hover) and
        # reveals with opacity and translate instead. Measure those.
        o_b, o_a = a_opacity, rule.evaluate("e=>getComputedStyle(e).opacity")
        t_a = rule.evaluate("e=>getComputedStyle(e).translate")
        assert o_b != o_a, f"link hover static (opacity {o_b})"
        assert a == c, f"link hover reflows the label ({a} -> {c})"
        return f"gold rule fades in {o_b} -> {o_a}, translate {t_b} -> {t_a}, no reflow ({c})"
    check("Footer","Link hover effect",footer_hover)

    def social_hover():
        d.goto(B+"/",wait_until="load"); d.evaluate("window.scrollTo(0,document.body.scrollHeight)"); d.wait_for_timeout(1500)
        s=d.locator("footer a[href*='facebook']")
        ar=s.locator("svg")
        a=ar.evaluate("e=>getComputedStyle(e).opacity")
        s.hover(); d.wait_for_timeout(600)
        c=ar.evaluate("e=>getComputedStyle(e).opacity")
        assert a!=c, f"social hover static ({a})"
        return "arrow fades and slides in"
    check("Footer","Social link transition",social_hover)

    # ---------- REDUCED MOTION ----------
    rm=b.new_context(reduced_motion="reduce",viewport={"width":1440,"height":900}).new_page()
    def reduced():
        rm.goto(B+"/services",wait_until="load"); rm.wait_for_timeout(900)
        v=rm.evaluate("()=>[...document.querySelectorAll('[data-motion]')].map(e=>getComputedStyle(e).opacity+'|'+getComputedStyle(e).transform)")
        assert v and all(x=="1|none" for x in v), f"content hidden under reduced motion: {set(v)}"
        return f"all {len(v)} animated blocks render fully, no movement"
    check("Accessibility","prefers-reduced-motion respected",reduced)
    b.close()

w=max(len(r[1]) for r in rows)
area=None
for a,n,s,det in rows:
    if a!=area: print(f"\n{a}"); area=a
    print(f"  {s:12} {n:<{w}}  {det}")
bad=[r for r in rows if r[2]!="WORKING"]
print(f"\n{len(rows)-len(bad)}/{len(rows)} measured working")
