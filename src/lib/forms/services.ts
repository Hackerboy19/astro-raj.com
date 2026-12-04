import { pagesIn } from "@/lib/content";

/** Service names a visitor can choose in a form (services and remedies published on astro-raj.com). */
export function enquirableServices(): string[] {
  return [...pagesIn("services"), ...pagesIn("remedies")].map((p) => p.label);
}
