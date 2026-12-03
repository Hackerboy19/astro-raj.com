import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SplitHeading, Reveal } from "@/components/motion/Motion";
import { Ornament } from "@/components/decor/Ornament";

export type Crumb = { name: string; path: string };

export function PageHero({ title, crumbs, intro, eyebrow }: { title: string; crumbs: Crumb[]; intro?: string; eyebrow?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-brown/[0.06] bg-gradient-to-b from-sand/70 to-ivory">
      <Ornament className="pointer-events-none absolute -right-24 -top-24 size-[420px] text-gold/25" />
      <div className="container-x relative py-14 sm:py-20">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-xs text-muted">
            {crumbs.map((c, i) => (
              <li key={c.path} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3" aria-hidden />}
                {i === crumbs.length - 1 ? (
                  <span aria-current="page" className="text-brown">{c.name}</span>
                ) : (
                  <Link href={c.path} className="hover:text-terracotta">{c.name}</Link>
                )}
              </li>
            ))}
          </ol>
        </nav>
        {eyebrow && <p className="eyebrow mt-8">{eyebrow}</p>}
        <SplitHeading text={title} className="display mt-3 max-w-4xl text-[2.5rem] leading-[1.05] sm:text-[3.4rem] lg:text-[4rem]" />
        {intro && (
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
