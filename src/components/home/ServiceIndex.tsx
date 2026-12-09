"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

export type IndexItem = { route: string; title: string; text: string; image?: { src: string; alt: string } };

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Services as an editorial index rather than a card grid: large numbered rows divided by hairlines.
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
              className="group relative grid grid-cols-[2.5rem_1fr] items-start gap-x-4 py-7 sm:grid-cols-[3.5rem_1fr_auto] sm:items-center sm:gap-x-6 sm:py-9"
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
            >
              <span className="pt-1.5 font-display text-[1.05rem] italic text-terracotta sm:pt-0" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-display text-[1.9rem] font-medium leading-[1.05] text-brown transition-[color,transform] duration-500 ease-[var(--ease-out-soft)] group-hover:translate-x-1.5 group-hover:text-terracotta sm:text-[2.6rem]">
                  <Link href={s.route} className="after:absolute after:inset-0 after:content-['']">
                    {s.title}
                  </Link>
                </h3>
                <p className="mt-2 max-w-[52ch] text-[0.95rem] leading-relaxed text-muted">{s.text}</p>
                <div className="relative z-10 mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[0.88rem] font-medium sm:hidden">
                  <Link href={s.route} className="text-brown">Explore</Link>
                  <Link href={`${s.route}#enquire`} className="text-terracotta">Enquire Now</Link>
                </div>
              </div>
              <div className="relative z-10 hidden items-center gap-5 sm:flex">
                <Link href={`${s.route}#enquire`} className="text-[0.88rem] font-medium text-terracotta opacity-70 transition-opacity hover:underline group-hover:opacity-100" aria-label={`Enquire Now about ${s.title}`}>
                  Enquire Now
                </Link>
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
