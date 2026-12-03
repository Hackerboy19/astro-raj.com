import type { MetadataRoute } from "next";
import { allPages } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const indexes = ["/services", "/free-services", "/predictions", "/remedies", "/request-consultation"];
  const routes = [...new Set([...allPages.map((p) => p.route), ...indexes])];
  return routes.map((r) => ({
    url: `${SITE.url}${r === "/" ? "" : r}`,
    changeFrequency: r.startsWith("/predictions") ? "weekly" : "monthly",
    priority: r === "/" ? 1 : indexes.includes(r) ? 0.8 : 0.6,
  }));
}
