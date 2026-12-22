"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export type IndexItem = { route: string; title: string; text: string; image?: { src: string; alt: string } };

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Services as an editorial index rather than a card grid: large rows divided by hairlines.
 * On desktop the original astro-raj.com image for the hovered row appears in a framed plate.
 */
export function ServiceIndex({ items }: { items: IndexItem[] }) {
  const [active, setActive] = useState<number>(0);
  const reduce = useReducedMotion();
  const current = items[active];

  return (
    <div className="relative mt-14 grid grid-cols-12 lg:gap-x-10">
      <div className="relative col-span-4 hidden lg:block" aria-hidden>
        <div className="sticky top-[calc(var(--header-h)+40px)]">
          <AnimatePresence mode="wait">
            {current?.image && (
              <motion.div
                key={current.route}
                className="plate w-full max-w-[320px]"
                initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
                animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: EASE }}
              >
                <Image src={current.image.src} alt="" width={640} height={400} sizes="320px" className="plate-img aspect-[16/10] object-cover" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <ol className="col-span-12 border-t border-brown/20 lg:col-span-8">
        {items.map((s, i) => (
          <motion.li
            key={s.route}
            data-motion
            className="border-b border-brown/20"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }}
            transition={{ duration: 0.7, delay: i * 0.07, ease: EASE }}
          >
            <div
              className="group relative grid grid-cols-1 items-start gap-x-4 py-7 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-x-6 sm:py-9"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <div>
                <h3 className="font-display text-title font-medium leading-[1.05] text-brown transition-[color,transform] duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-1.5 group-hover:text-terracotta sm:text-headline">
                  <Link href={s.route} className="after:absolute after:inset-0 after:content-['']">
                    {s.title}
                  </Link>
                </h3>
                <p className="mt-2 max-w-[52ch] text-body leading-relaxed text-muted">{s.text}</p>
                <Link href={`${s.route}#enquire`} className="relative z-10 mt-3 inline-block py-1 text-small font-semibold text-terracotta hover:underline" aria-label={`Enquire Now about ${s.title}`}>
                  Enquire Now
                </Link>
              </div>
              <div className="relative z-10 hidden items-center gap-5 sm:flex">
                <span className="grid size-12 place-items-center rounded-full border border-brown/20 text-brown transition-[background-color,border-color,color,transform] duration-500 ease-[var(--ease-out-soft)] group-hover:rotate-45 group-hover:border-terracotta group-hover:bg-terracotta group-hover:text-warm" aria-hidden>
                  <ArrowUpRight className="size-5" />
                </span>
              </div>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
