import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SplitHeading, Reveal } from "@/components/motion/Motion";

export type Crumb = { name: string; path: string };

/** Text-led page header shared by index and utility pages: breadcrumb, oversized serif title, short intro. */
export function PageHero({ title, crumbs, intro, kicker }: { title: string; crumbs: Crumb[]; intro?: string; kicker?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="container-x relative py-12 sm:py-16 lg:py-20">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-1 text-[0.8rem] text-muted">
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
        <p className="mt-9 flex items-center gap-3 text-[0.78rem] font-medium uppercase tracking-[0.2em] text-muted">
          <span className="h-px w-8 bg-gold" aria-hidden />
          {kicker ?? "Astro Raj"}
        </p>
        <SplitHeading text={title} className="display mt-5 max-w-5xl text-[2.6rem] leading-[1.02] sm:text-[3.8rem] lg:text-[4.6rem]" />
        {intro && (
          <Reveal delay={0.25}>
            <p className="mt-6 max-w-[52ch] text-[1.08rem] leading-relaxed text-brown/75">{intro}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
