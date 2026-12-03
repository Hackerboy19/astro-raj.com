import type { Metadata } from "next";
import type { SourcePage } from "./content";
import { firstImage } from "./content";
import { SITE } from "./site";

/** Metadata built only from the source page's own <title> and meta description. */
export function pageMetadata(p: SourcePage): Metadata {
  const img = firstImage(p);
  return {
    title: { absolute: p.title },
    description: p.description || undefined,
    alternates: { canonical: p.route },
    openGraph: { title: p.title, description: p.description || undefined, url: p.route, images: img ? [img.src] : undefined },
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
