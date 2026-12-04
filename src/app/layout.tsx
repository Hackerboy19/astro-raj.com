import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/600-italic.css";
import "@fontsource-variable/inter";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FloatingContact } from "@/components/layout/FloatingContact";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { MobileNavProvider } from "@/components/layout/MobileNavContext";
import { ScrollProgress } from "@/components/motion/Motion";
import { SITE } from "@/lib/site";
import { pageByRoute } from "@/lib/content";
import { JsonLd, organizationSchema } from "@/lib/seo";
import { NAV } from "@/lib/nav";
import { enquirableServices } from "@/lib/forms/services";
import { Analytics } from "@/components/analytics/Analytics";

const home = pageByRoute("/")!;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: home.title, template: `%s | ${SITE.name}` },
  description: home.description,
  applicationName: SITE.name,
  openGraph: { type: "website", siteName: SITE.name, locale: "en_IN", title: home.title, description: home.description, images: ["/media/astrologer-rajesh-agarwal-9c627b.jpg"] },
  twitter: { card: "summary_large_image", site: "@srastrovastu" },
  icons: { icon: "/brand-emblem.png" },
};

export const viewport: Viewport = { themeColor: "#FAF7F0", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:bg-brown focus:px-4 focus:py-2 focus:text-warm">
          Skip to content
        </a>
        <ScrollProgress />
        <MobileNavProvider>
          <Header nav={NAV} />
          <main id="main" className="pt-[var(--header-h)]">
            {children}
          </main>
          <Footer />
          <FloatingContact services={enquirableServices()} />
          <MobileTabBar />
        </MobileNavProvider>
        <Analytics />
        <JsonLd data={organizationSchema()} />
      </body>
    </html>
  );
}
