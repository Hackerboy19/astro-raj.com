"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * One published quote at a time, set large. Quotes are shown verbatim and each appears once.
 * Auto-advances slowly, pauses on hover/focus, and never moves under reduced motion.
 */
export function FeedbackQuotes({ items }: { items: string[] }) {
  const unique = [...new Set(items.map((t) => t.trim()))];
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const n = unique.length;

  useEffect(() => {
    if (reduce || paused || n < 2) return;
    const t = setTimeout(() => setI((x) => (x + 1) % n), 7000);
    return () => clearTimeout(t);
  }, [i, paused, reduce, n]);

  if (n === 0) return null;
  return (
    <figure
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Customer feedback"
    >
      <span aria-hidden className="block font-display text-[6rem] leading-[0.5] text-gold/70">“</span>
      <div className="relative min-h-[11rem] sm:min-h-[12.5rem]" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={i}
            className={unique[i].length > 110 ? "font-display text-[1.45rem] leading-[1.32] text-brown sm:text-[1.85rem]" : "font-display text-[1.75rem] leading-[1.28] text-brown sm:text-[2.35rem]"}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(4px)" }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            {unique[i]}
          </motion.blockquote>
        </AnimatePresence>
      </div>
      <figcaption className="mt-8 flex items-center justify-between gap-6 border-t border-line pt-5">
        <span className="text-[0.85rem] text-muted">
          <span className="font-display text-[1.1rem] text-brown">{String(i + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")} · Customer, astro-raj.com
        </span>
        <span className="flex gap-2">
          <button type="button" onClick={() => setI((i - 1 + n) % n)} aria-label="Previous feedback" className="grid size-11 place-items-center rounded-full border border-brown/20 text-brown transition-colors hover:border-terracotta hover:text-terracotta">
            <ArrowLeft className="size-4" />
          </button>
          <button type="button" onClick={() => setI((i + 1) % n)} aria-label="Next feedback" className="grid size-11 place-items-center rounded-full border border-brown/20 text-brown transition-colors hover:border-terracotta hover:text-terracotta">
            <ArrowRight className="size-4" />
          </button>
        </span>
      </figcaption>
    </figure>
  );
}
