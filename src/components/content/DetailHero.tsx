"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Phone, ArrowDown } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { SITE } from "@/lib/site";
import type { Crumb } from "./PageHero";

const EASE = [0.22, 1, 0.36, 1] as const;

export type HeroVariant = "split" | "band" | "free" | "notice";

/**
 * Page-specific hero for service, free-service, remedy and prediction pages. One design system,
 * four compositions, chosen by section and position so neighbouring pages do not look identical:
 *  split  — title left, the page's original image in an offset sandstone plate on the right
 *  band   — title over a wide, cropped image band
 *  free   — title with the free-service terms
 *  notice — text-led, for prediction and remedy pages whose images are promotional banners
 */
export function DetailHero({
  variant,
  title,
  label,
  intro,
  crumbs,
  image,
  terms,
  ctaLabel = "Enquire Now",
}: {
  variant: HeroVariant;
  title: string;
  label: string;
  intro?: string;
  crumbs: Crumb[];
  image?: { src: string; alt: string; width?: number; height?: number };
  terms?: [string, string][];
  ctaLabel?: string;
}) {
  const reduce = useReducedMotion();
  const up = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.85, delay: d, ease: EASE } });
  const words = title.split(" ");

  const Title = (
    <h1 className="display text-headline leading-[1.02] sm:text-headline-lg lg:text-display" aria-label={title}>
      {words.map((w, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <motion.span data-motion className="inline-block" initial={reduce ? false : { y: "105%" }} animate={{ y: 0 }} transition={{ duration: 0.95, delay: 0.08 + i * 0.05, ease: EASE }}>
            {w}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </h1>
  );

  const Crumbs = (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-label text-muted">
        {crumbs.map((c, i) => (
          <li key={c.path} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3" aria-hidden />}
            {i === crumbs.length - 1 ? <span aria-current="page" className="text-brown">{c.name}</span> : <Link href={c.path} className="hover:text-terracotta">{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );

  const Actions = (
    <motion.div data-motion className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4" {...up(0.45)} data-track-location="page_hero" data-service={label}>
      <a href="#enquire" className="btn-primary group">
        {ctaLabel}
        <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
      </a>
      <a href={`tel:${SITE.primaryTel}`} className="btn-ghost">
        <Phone className="size-4 text-terracotta" aria-hidden /> Call {SITE.primaryDisplay}
      </a>
    </motion.div>
  );

  const Intro = intro ? (
    <motion.p data-motion className="mt-6 max-w-[52ch] text-lead leading-[1.75] text-brown/80" {...up(0.3)}>
      {intro}
    </motion.p>
  ) : null;

  const plate = (cls: string, sizes: string, aspect?: string) =>
    image && (
      <motion.div
        data-motion
        className={`plate relative ${cls}`}
        initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={{ duration: 1.2, delay: 0.25, ease: EASE }}
      >
        {aspect ? (
          <span className={`relative block overflow-hidden ${aspect}`}>
            <Image src={image.src} alt={image.alt} fill priority sizes={sizes} className="plate-img h-full object-cover" />
          </span>
        ) : (
          <Image src={image.src} alt={image.alt} width={image.width ?? 800} height={image.height ?? 500} priority sizes={sizes} className="plate-img w-full" />
        )}
      </motion.div>
    );

  if (variant === "split" || variant === "band") {
    return (
      <section className="relative overflow-hidden border-b border-line">
        <div className="container-x grid grid-cols-12 items-center gap-y-12 py-12 sm:py-16 lg:gap-x-12 lg:py-20">
          <div className="col-span-12 lg:col-span-7">
            {Crumbs}
            <div className="mt-5">{Title}</div>
            {Intro}
            {Actions}
          </div>
          <div className="relative col-span-12 lg:col-span-5">
            <span aria-hidden className="absolute -right-4 -top-4 hidden h-full w-full border border-gold/45 sm:block" />
            {plate("w-full", "(min-width: 1024px) 40vw, 92vw")}
          </div>
        </div>
      </section>
    );
  }

  // free + notice: text-led compositions
  return (
    <section className={`relative overflow-hidden border-b border-line ${variant === "free" ? "bg-warm" : "bg-sand/60"}`}>
      <div className="container-x relative grid grid-cols-12 gap-y-10 py-12 sm:py-16 lg:gap-x-12 lg:py-20">
        <div className="col-span-12 lg:col-span-8">
          {Crumbs}
          <div className="mt-5">{Title}</div>
          {Intro}
          {Actions}
        </div>
        {terms && terms.length > 0 && (
          <motion.dl data-motion className="col-span-12 self-end border-t border-brown/15 lg:col-span-4" {...up(0.5)}>
            {terms.map(([k, v]) => (
              <div key={k} className="grid grid-cols-[110px_1fr] gap-4 border-b border-brown/15 py-3.5 text-small">
                <dt className="text-[0.75rem] text-muted">{k}</dt>
                <dd className="text-brown">{v}</dd>
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </section>
  );
}
