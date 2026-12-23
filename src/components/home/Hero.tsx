"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Editorial hero. Asymmetric: an oversized serif headline that runs over the edge of a framed
 * arch portrait of the founder. Copy is limited to what astro-raj.com states: Astro Raj, the online
 * astrology consultancy started by Mr. Rajesh Agarwal (renowned as Astro-Raj), in Jaipur.
 */
export function Hero() {
  const reduce = useReducedMotion();
  const media = useRef<HTMLDivElement>(null);

  // Gentle image movement on scroll (GSAP ScrollTrigger, desktop pointer only).
  useEffect(() => {
    if (reduce || !media.current || !window.matchMedia("(pointer: fine)").matches) return;
    let ctx: { revert: () => void } | undefined;
    let dead = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (dead || !media.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.to(media.current!.querySelector("[data-parallax]"), { yPercent: 7, ease: "none", scrollTrigger: { trigger: media.current, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(media.current!.querySelector("[data-frame]"), { yPercent: -6, ease: "none", scrollTrigger: { trigger: media.current, start: "top top", end: "bottom top", scrub: true } });
      });
    })();
    return () => {
      dead = true;
      ctx?.revert();
    };
  }, [reduce]);

  const up = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: EASE } });
  const line = (text: React.ReactNode, d: number, extra = "") => (
    <span className="block overflow-hidden pb-[0.06em]">
      <motion.span data-motion className={`block ${extra}`} initial={reduce ? false : { y: "108%" }} animate={{ y: 0 }} transition={{ duration: 1.05, delay: d, ease: EASE }}>
        {text}
      </motion.span>
    </span>
  );

  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      {/* Paper texture + one soft light source; no gradients beyond this */}
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(48%_60%_at_78%_38%,rgb(243_235_221/0.9)_0%,transparent_72%)]" />

      <svg aria-hidden viewBox="-100 -100 200 200" className="pointer-events-none absolute -right-40 -top-40 size-[640px] text-gold opacity-25" fill="none" stroke="currentColor" strokeWidth="0.3">
        <circle r="96" />
        <circle r="74" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} y1="-96" y2="-74" transform={`rotate(${i * 30})`} />)}
      </svg>
      <div className="container-x relative grid grid-cols-12 items-end gap-y-12 pb-16 pt-8 sm:pt-14 lg:min-h-[calc(100svh-var(--header-h))] lg:pb-20">
        {/* Text column */}
        <div className="relative z-10 col-span-12 lg:col-span-7 lg:self-center">
          <motion.p data-motion className="flex items-center gap-3 text-label font-medium text-muted" {...up(0)}>
            <span className="h-px w-8 bg-gold" aria-hidden />
            {SITE.name}<span className="hidden sm:inline"> · {SITE.tagline}</span> · {SITE.india.city}
          </motion.p>

          <h1 id="hero-title" className="display mt-7 text-headline leading-[0.98] sm:text-headline-lg lg:text-headline-lg xl:text-display">
            {line("Ancient Wisdom.", 0.12)}
            {line("Personalised Guidance.", 0.24)}
          </h1>

          <motion.p data-motion className="mt-8 max-w-[44ch] text-lead leading-[1.75] text-brown/80" {...up(0.5)}>
            Request a personal on-call consultation with Astro Raj — the online astrology consultancy started by{" "}
            {SITE.founder}. Tell us what you need guidance on and when suits you; we call to confirm a time.
          </motion.p>

          <motion.div data-motion className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4" {...up(0.62)} data-track-location="hero">
            <Link href="/request-consultation" className="btn-primary group !px-7 !py-3.5 text-body">
              Book a Consultation
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/services" className="btn-ghost !px-7 !py-3.5 text-body">
              Explore Astrology Services
            </Link>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex items-center gap-2 py-1 text-body font-medium text-brown">
              <MessageCircle className="size-4 text-olive" aria-hidden /> WhatsApp
            </a>
            <a href={`tel:${SITE.primaryTel}`} className="link-underline inline-flex items-center gap-2 py-1 text-body font-medium text-brown">
              <Phone className="size-4 text-terracotta" aria-hidden /> {SITE.primaryDisplay}
            </a>
          </motion.div>
        </div>

        {/* Portrait: arch mask reveal, offset sandstone frame, hairline gold arch drawn in */}
        <div ref={media} className="relative col-span-12 mx-auto w-full max-w-[440px] sm:max-w-[480px] lg:col-span-5 lg:max-w-none lg:self-center">
          <div data-frame aria-hidden className="absolute inset-0 translate-x-4 translate-y-5 rounded-t-[999px] bg-sand-deep/70 sm:translate-x-6 sm:translate-y-7" />
          <motion.div
            data-motion
            className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] bg-sand"
            initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 999px 999px 0 0)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 999px 999px 0 0)" }}
            transition={{ duration: 1.5, delay: 0.2, ease: EASE }}
          >
            <motion.div data-parallax className="absolute -inset-y-[6%] inset-x-0" initial={reduce ? false : { scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.2, delay: 0.2, ease: EASE }}>
              <Image
                src="/media/astrologer-rajesh-agarwal-9c627b.jpg"
                alt={`${SITE.founder}, known as Astro-Raj, at his desk`}
                fill
                priority
                sizes="(min-width: 1024px) 34vw, (min-width: 640px) 480px, 90vw"
                className="object-cover object-[50%_28%]"
              />
            </motion.div>
          </motion.div>
          <svg aria-hidden viewBox="0 0 400 500" className="pointer-events-none absolute -inset-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] text-gold sm:-inset-4 sm:h-[calc(100%+2rem)] sm:w-[calc(100%+2rem)]" fill="none" preserveAspectRatio="none">
            <motion.path
              d="M2 498 V200 A198 198 0 0 1 398 200 V498"
              stroke="currentColor"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              strokeDasharray="1"
              initial={reduce ? false : { strokeDashoffset: 1 }}
              animate={{ strokeDashoffset: 0 }}
              transition={{ duration: 2.2, delay: 0.6, ease: EASE }}
            />
          </svg>
          <motion.figure data-motion className="absolute -bottom-7 left-0 bg-ivory py-3 pr-5 sm:-left-6 sm:pl-6" {...up(1.0)}>
            <figcaption>
              <span className="block font-display text-title-sm leading-tight text-brown">{SITE.founder}</span>
              <span className="text-label text-muted">Founder · renowned as Astro-Raj</span>
            </figcaption>
          </motion.figure>
        </div>
      </div>
    </section>
  );
}
