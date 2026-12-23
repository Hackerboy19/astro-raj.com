"use client";

import { motion, useReducedMotion } from "motion/react";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Consultation stages joined by a hairline that draws across as the section enters. */
export function ProcessLine({ steps }: { steps: { title: string; text: string }[] }) {
  const reduce = useReducedMotion();
  return (
    <div className="relative mt-16">
      <svg aria-hidden className="absolute left-0 right-0 top-[27px] hidden h-px w-full md:block" preserveAspectRatio="none" viewBox="0 0 100 1">
        <motion.line
          x1="0" y1="0.5" x2="100" y2="0.5"
          stroke="var(--color-gold)" strokeWidth="1" vectorEffect="non-scaling-stroke"
          pathLength={1}
          strokeDasharray="1"
          initial={reduce ? false : { strokeDashoffset: 1 }}
          whileInView={{ strokeDashoffset: 0 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 1.6, ease: EASE }}
        />
      </svg>
      <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-10 lg:grid-cols-5 lg:gap-6">
        {steps.map((s, i) => (
          <motion.li
            key={s.title}
            data-motion
            className="relative grid grid-cols-[56px_1fr] gap-x-5 md:block"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -15% 0px" }}
            transition={{ duration: 0.8, delay: 0.15 + i * 0.18, ease: EASE }}
          >
            {i < steps.length - 1 && <span aria-hidden className="absolute left-[27px] top-14 bottom-[-2.5rem] w-px bg-gold/50 md:hidden" />}
            <span className="relative grid size-14 place-items-center rounded-full border border-gold/60 bg-sand font-display text-title-sm italic text-terracotta">
              {i + 1}
            </span>
            <div className="md:mt-7">
              <h3 className="font-display text-[1.7rem] leading-tight text-brown">{s.title}</h3>
              <p className="mt-2 max-w-[34ch] text-[0.96rem] leading-relaxed text-brown/75">{s.text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
