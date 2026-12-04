import type { Metadata } from "next";
import type { SourcePage } from "./content";
import { allPages, excerpt, firstImage } from "./content";
import { SITE } from "./site";

// A few astro-raj.com pages reuse another page's <title>/description (e.g. interior-designer.php copies the
// Vastu page). The first page keeps the source text; later copies get a title from their own heading and a
// description from their own first paragraph, so every URL has unique metadata without inventing copy.
const firstWithTitle = new Map<string, string>();
const firstWithDesc = new Map<string, string>();
for (const p of allPages) {
  if (p.title && !firstWithTitle.has(p.title)) firstWithTitle.set(p.title, p.route);
  if (p.description && !firstWithDesc.has(p.description)) firstWithDesc.set(p.description, p.route);
}

/** Metadata built only from the source page's own <title>, meta description, heading and text. */
export function pageMetadata(p: SourcePage): Metadata {
  const img = firstImage(p);
  const title = firstWithTitle.get(p.title) === p.route ? p.title : `${p.h1 || p.label} | ${SITE.name}`;
  const own = p.description && firstWithDesc.get(p.description) === p.route ? p.description : "";
  // Pages without their own description fall back to their first paragraph, then to verified site facts.
  const description = own || excerpt(p, 155) || `${p.h1 || p.label} — ${SITE.name}, ${SITE.tagline} in ${SITE.india.city}.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: p.route },
    openGraph: { title, description, url: p.route, images: img ? [img.src] : undefined },
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

// Only verified facts: name, founder, contact details and addresses from astro-raj.com. No ratings, reviews or claims.
export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE.name,
    url: SITE.url,
    email: SITE.email,
    telephone: SITE.primaryDisplay,
    founder: { "@type": "Person", name: "Rajesh Agarwal", alternateName: "Astro-Raj" },
    image: `${SITE.url}/media/astrologer-rajesh-agarwal-9c627b.jpg`,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.india.street,
      addressLocality: SITE.india.city,
      postalCode: SITE.india.postalCode,
      addressCountry: SITE.india.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: SITE.india.geo.lat, longitude: SITE.india.geo.lng },
    sameAs: SITE.social.map((s) => s.href),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE.url}${it.path}` })),
  };
}

/** Service offered by Astro Raj — name and description taken from the service page itself. No prices or ratings. */
export function serviceSchema(p: SourcePage) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.label,
    ...(p.description ? { description: p.description } : {}),
    url: `${SITE.url}${p.route}`,
    areaServed: "IN",
    provider: { "@type": "ProfessionalService", name: SITE.name, url: SITE.url, telephone: SITE.primaryDisplay },
  };
}
