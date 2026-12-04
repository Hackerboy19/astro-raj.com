"use client";

import Script from "next/script";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution, track } from "@/lib/analytics/client";

// Only a well-formed measurement ID is ever written into the page.
const GA_ID = /^G-[A-Z0-9]{4,20}$/.test(process.env.NEXT_PUBLIC_GA_ID || "") ? process.env.NEXT_PUBLIC_GA_ID : undefined;

/**
 * Loads GA4 only when NEXT_PUBLIC_GA_ID is set, records first-touch attribution, and turns clicks on
 * tel: and WhatsApp links anywhere on the site into click_call / click_whatsapp events.
 */
export function Analytics() {
  const pathname = usePathname();

  useEffect(() => {
    captureAttribution();
  }, [pathname]);

  useEffect(() => {
    if (/^\/services\/|^\/remedies\//.test(pathname)) track("view_service", { service: document.querySelector("h1")?.textContent?.trim() });
    if (pathname === "/payment") track("view_payment");
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") || "";
      const where = a.closest("[data-track-location]")?.getAttribute("data-track-location") || undefined;
      const service = a.closest("[data-service]")?.getAttribute("data-service") || undefined;
      if (href.startsWith("tel:")) track("click_call", { link_location: where, service });
      else if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) track("click_whatsapp", { link_location: where, service });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!GA_ID) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="ga4" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
