import data from "@/content/pages.json";

export type Block =
  | { type: "img"; src: string; width: number; height: number; alt: string }
  | { type: "h2" | "h3" | "h4" | "h5" | "p" | "li" | "blockquote"; text: string };

export type Section = "home" | "page" | "services" | "free" | "predictions" | "remedies";

export type SourcePage = {
  file: string;
  sourceUrl: string;
  section: Section;
  slug: string;
  route: string;
  label: string;
  group: string | null;
  hidden: boolean;
  archive: boolean;
  latestYear: number | null;
  title: string;
  description: string;
  h1: string;
  blocks: Block[];
};

const pages = data.pages as SourcePage[];

export const allPages = pages;
export const testimonials = data.testimonials as string[];
export const testimonialsWithheld = data.testimonialsWithheld as { text: string; reason: string }[];
export const predictionNotices = data.predictionNotices as string[];
export const legacyRedirects = data.redirects as { source: string; destination: string }[];

export function pageByRoute(route: string) {
  return pages.find((p) => p.route === route);
}

export function pagesIn(section: Section, opts: { includeHidden?: boolean } = {}) {
  return pages.filter((p) => p.section === section && (opts.includeHidden || !p.hidden));
}

export function pageBySlug(section: Section, slug: string) {
  return pages.find((p) => p.section === section && p.slug === slug);
}

export function firstImage(p: SourcePage) {
  return p.blocks.find((b): b is Extract<Block, { type: "img" }> => b.type === "img");
}

export function images(p: SourcePage) {
  return p.blocks.filter((b): b is Extract<Block, { type: "img" }> => b.type === "img");
}

/** First body paragraph of a source page, shortened for card previews (wording unchanged). */
export function excerpt(p: SourcePage, max = 150) {
  const para = p.blocks.find((b) => b.type === "p" && "text" in b && b.text.length > 60);
  if (!para || !("text" in para)) return "";
  const t = para.text;
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")) + "…";
}
