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
  const siblings = pagesIn(section).filter((p) => p.slug !== slug && (!page.group || p.group === page.group)).slice(0, 8);
  return (
    <ContentPage
      page={page}
      crumbs={[{ name: "Home", path: "/" }, { name: meta.name, path: meta.path }, { name: page.label, path: page.route }]}
      related={siblings.map((p) => ({ label: p.label, href: p.route }))}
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
              <h2 id={`g-${set.title}`} className="display mb-8 border-t border-line pt-6 text-display-7">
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

export function CardGrid({ pages }: { pages: SourcePage[] }) {
  return (
    <Stagger as="ul" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {pages.map((p) => (
        <StaggerItem as="li" key={p.route}>
          <ServiceCard page={p} />
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export function ServiceCard({ page }: { page: SourcePage }) {
  const img = firstImage(page);
  const text = excerpt(page, 130);
  return (
    <Link href={page.route} className="card group flex h-full flex-col p-3 transition-[border-color,box-shadow] duration-300 hover:border-gold/55 hover:shadow-lift">
      <span className="relative block aspect-[16/10] overflow-hidden rounded-[2px] bg-sand">
        {img ? (
          <Image
            src={img.src}
            alt={img.alt || page.label}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover [filter:saturate(0.88)_contrast(1.02)] transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
          />
        ) : (
          <span className="grid h-full place-items-center px-4 text-center text-sm text-muted">Image to be supplied</span>
        )}
      </span>
      <span className="flex flex-1 flex-col px-3 pb-2 pt-5">
        <span className="flex items-start justify-between gap-3">
          <h3 className="display text-display-8 leading-snug transition-colors group-hover:text-terracotta">{page.label}</h3>
          <ArrowRight aria-hidden className="mt-1.5 size-4 shrink-0 -translate-x-1 text-terracotta opacity-0 transition-[translate,opacity] duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
        </span>
        {text && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{text}</p>}
      </span>
    </Link>
  );
}
