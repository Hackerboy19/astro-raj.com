import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentPage } from "./ContentPage";
import { PageHero } from "./PageHero";
import { Stagger, StaggerItem } from "@/components/motion/Motion";
import { excerpt, firstImage, pageBySlug, pagesIn, type Section, type SourcePage } from "@/lib/content";
import { pageMetadata, JsonLd, breadcrumbSchema } from "@/lib/seo";

export const SECTION_META: Record<Exclude<Section, "home" | "page">, { name: string; path: string }> = {
  services: { name: "Services", path: "/services" },
  free: { name: "Free Services", path: "/free-services" },
  predictions: { name: "Prediction", path: "/predictions" },
  remedies: { name: "Remedies", path: "/remedies" },
};

type S = keyof typeof SECTION_META;

export function sectionStaticParams(section: S) {
  return pagesIn(section, { includeHidden: true }).map((p) => ({ slug: p.slug }));
}

export async function sectionDetailMetadata(section: S, params: Promise<{ slug: string }>): Promise<Metadata> {
  const { slug } = await params;
  const p = pageBySlug(section, slug);
  return p ? pageMetadata(p) : {};
}

export async function SectionDetail({ section, params }: { section: S; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pageBySlug(section, slug);
  if (!page) notFound();
  const meta = SECTION_META[section];
  const all = pagesIn(section);
  const siblings = all.filter((p) => p.slug !== slug && (!page.group || p.group === page.group)).slice(0, 3);
  return (
    <ContentPage
      page={page}
      position={Math.max(0, all.findIndex((p) => p.slug === slug))}
      crumbs={[{ name: "Home", path: "/" }, { name: meta.name, path: meta.path }, { name: page.label, path: page.route }]}
      related={siblings.map((p) => {
        const img = firstImage(p);
        return { label: p.label, href: p.route, image: img ? { src: img.src, alt: img.alt } : undefined, text: excerpt(p, 110) };
      })}
    />
  );
}

export function sectionIndexMetadata(section: S): Metadata {
  const meta = SECTION_META[section];
  const labels = pagesIn(section).map((p) => p.label);
  return { title: meta.name, description: `Astro Raj ${meta.name}: ${labels.join(", ")}.`.slice(0, 300), alternates: { canonical: meta.path } };
}

export function SectionIndex({ section, groups }: { section: S; groups?: string[] }) {
  const meta = SECTION_META[section];
  const all = pagesIn(section, { includeHidden: true });
  const sets = groups
    ? groups.map((g) => ({ title: g, pages: all.filter((p) => (p.archive ? "Past tournaments (archive)" : p.group || "More") === g) }))
    : [{ title: "", pages: all }];
  const crumbs = [{ name: "Home", path: "/" }, { name: meta.name, path: meta.path }];
  return (
    <>
      <PageHero title={meta.name} crumbs={crumbs} />
      <div className="container-x py-14">
        {sets.map((set) => (
          <section key={set.title} className="mb-16 last:mb-0" aria-labelledby={set.title ? `g-${set.title}` : undefined}>
            {set.title && (
              <h2 id={`g-${set.title}`} className="display mb-6 text-[1.9rem]">
                {set.title}
              </h2>
            )}
            <CardGrid pages={set.pages} />
          </section>
        ))}
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}

/** Editorial list: framed original thumbnail, serif title, one line of the page's own text. */
export function CardGrid({ pages }: { pages: SourcePage[] }) {
  return (
    <Stagger as="ul" className="grid grid-cols-1 gap-x-14 border-t border-brown/15 md:grid-cols-2">
      {pages.map((p) => (
        <StaggerItem as="li" key={p.route} className="border-b border-brown/15">
          <ServiceCard page={p} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function ServiceCard({ page }: { page: SourcePage }) {
  const img = firstImage(page);
  const text = excerpt(page, 120);
  return (
    <Link href={page.route} className="group grid grid-cols-[112px_1fr] items-center gap-5 py-6 sm:grid-cols-[150px_1fr] sm:gap-7">
      <span className="plate block overflow-hidden !p-1.5">
        <span className="relative block aspect-[4/3] overflow-hidden">
          {img ? (
            <Image src={img.src} alt="" fill sizes="150px" className="plate-img h-full object-cover transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]" />
          ) : (
            <span className="grid h-full place-items-center font-display text-3xl italic text-gold" aria-hidden>{page.label[0]}</span>
          )}
        </span>
      </span>
      <span className="min-w-0">
        <span className="flex items-start justify-between gap-3">
          <h3 className="font-display text-[1.45rem] leading-tight text-brown transition-colors group-hover:text-terracotta sm:text-[1.65rem]">{page.label}</h3>
          <ArrowRight aria-hidden className="mt-1.5 size-4 shrink-0 -translate-x-1 text-terracotta opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
        </span>
        {text && <p className="mt-1.5 line-clamp-2 text-[0.9rem] leading-relaxed text-muted">{text}</p>}
      </span>
    </Link>
  );
}
