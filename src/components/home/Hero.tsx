"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { Ornament } from "@/components/decor/Ornament";
import { SITE, whatsappLink } from "@/lib/site";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero({ words }: { words: string[] }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const media = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reduce || words.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % words.length), 2600);
    return () => clearInterval(t);
  }, [reduce, words.length]);

  // Subtle parallax on the portrait (GSAP ScrollTrigger)
  useEffect(() => {
    if (reduce || !media.current) return;
    let ctx: { revert: () => void } | undefined;
    let dead = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (dead || !media.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.to(media.current!.querySelector("[data-parallax]"), { yPercent: 8, scale: 1.06, ease: "none", scrollTrigger: { trigger: media.current, start: "top top", end: "bottom top", scrub: true } });
      });
    })();
    return () => {
      dead = true;
      ctx?.revert();
    };
  }, [reduce]);

  const fade = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: EASE } });

  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_20%,rgb(243_235_221)_0%,transparent_70%)]" />
      <div className="container-x relative grid grid-cols-1 items-center gap-12 pb-20 pt-10 sm:pt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:pb-28">
        <div>
          <h1 className="display text-[3.1rem] leading-[0.98] sm:text-[4.4rem] lg:text-[5.4rem]">
            <span className="block overflow-hidden pb-1">
              <motion.span data-motion className="block" initial={reduce ? false : { y: "100%" }} animate={{ y: 0 }} transition={{ duration: 1, delay: 0.1, ease: EASE }}>
                Raise your
              </motion.span>
            </span>
            <span className="relative block h-[1.08em] overflow-hidden italic text-terracotta">
              <span className="sr-only">{words.join(" ")}</span>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={words[i]}
                  aria-hidden
                  className="absolute left-0 top-0 block"
                  initial={reduce ? { opacity: 0 } : { y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.7, ease: EASE }}
                >
                  {words[i]}
                </motion.span>
              </AnimatePresence>
            </span>
          </h1>
          <motion.p data-motion className="mt-7 font-display text-[1.6rem] leading-snug text-terracotta-dark sm:text-[1.8rem]" {...fade(0.3)}>
            On-Call Astrology Consultation
          </motion.p>
          <motion.p data-motion className="mt-4 max-w-[46ch] text-[1.02rem] leading-[1.75] text-muted" {...fade(0.4)}>
            Request a personal consultation for whatever you need guidance on, at a time you prefer. Astro Raj will
            contact you to confirm availability.
          </motion.p>
          <motion.div data-motion className="mt-8 flex flex-wrap gap-3" {...fade(0.5)}>
            <Link href="/request-consultation" className="btn-primary group">
              Request On-Call Consultation
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link href="/services" className="btn-ghost">Explore Services</Link>
          </motion.div>
          <motion.div data-motion data-track-location="hero" className="mt-4 flex flex-wrap gap-x-6 gap-y-2" {...fade(0.6)}>
            <a href={`tel:${SITE.primaryTel}`} className="inline-flex items-center gap-2 py-1 text-sm font-medium text-brown transition-colors hover:text-terracotta">
              <Phone className="size-4 text-terracotta" aria-hidden /> Call Now · {SITE.primaryDisplay}
            </a>
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 py-1 text-sm font-medium text-brown transition-colors hover:text-olive">
              <MessageCircle className="size-4 text-olive" aria-hidden /> WhatsApp Now
            </a>
          </motion.div>
        </div>

        <div ref={media} className="relative mx-auto w-full max-w-[520px]">
          <Ornament className="absolute -inset-[14%] text-gold/40" />
          <motion.div
            data-motion
            className="relative aspect-[4/5] overflow-hidden rounded-t-[999px] rounded-b-[32px] border border-gold/30 bg-sand shadow-lift"
            initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 999px 999px 32px 32px)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 999px 999px 32px 32px)" }}
            transition={{ duration: 1.4, delay: 0.15, ease: EASE }}
          >
            <div data-parallax className="absolute inset-0">
              <Image src="/media/astrologer-rajesh-agarwal-9c627b.jpg" alt="Astrologer in Jaipur Rajesh Agarwal" fill priority sizes="(min-width: 1024px) 520px, 90vw" className="object-cover object-[50%_30%]" />
            </div>
          </motion.div>
          <motion.div
            data-motion
            className="card absolute -bottom-6 left-4 right-4 flex items-center gap-4 p-4 sm:left-auto sm:right-[-6%] sm:w-72"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease: EASE }}
          >
            <span className="grid grid-cols-1 size-11 shrink-0 place-items-center rounded-full bg-sand font-display text-xl text-terracotta" aria-hidden>✦</span>
            <span>
              <span className="block font-display text-[1.25rem] leading-tight">{SITE.founder}</span>
              <span className="text-xs text-muted">Renowned as Astro-Raj</span>
            </span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
