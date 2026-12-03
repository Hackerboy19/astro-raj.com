import type { NextConfig } from "next";
import content from "./src/content/pages.json";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  // 301 redirects from every astro-raj.com URL in the old sitemap to its new route, so search rankings and old links keep working.
  async redirects() {
    const legacy = content.redirects.map(({ source, destination }) => ({ source, destination, permanent: true }));
    return [
      ...legacy,
      { source: "/index-services.php", destination: "/", permanent: true },
      { source: "/about.php", destination: "/about", permanent: true },
      { source: "/contact.php", destination: "/contact", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      { source: "/media/(.*)", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
    ];
  },
};

export default nextConfig;
