import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Preview deployments must not be indexed; only production (VERCEL_ENV=production) is crawlable.
  const isProd = process.env.VERCEL_ENV ? process.env.VERCEL_ENV === "production" : true;
  return isProd
    ? { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] }], sitemap: `${SITE.url}/sitemap.xml` }
    : { rules: [{ userAgent: "*", disallow: "/" }] };
}
