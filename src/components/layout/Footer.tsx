import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { FOOTER_FREE, FOOTER_MORE, FOOTER_QUICK, FOOTER_SERVICES } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { BrandMark } from "./Header";
import { FooterNav } from "./FooterNav";
import { LeadForm } from "@/components/forms/LeadForm";
import { Reveal } from "@/components/motion/Motion";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line bg-sand">
      {/*
        Proportional columns rather than equal ones: the brand and contact blocks hold more
        content than the link lists, and the longest labels ("Commodity Market Prediction")
        need the extra width. The track count matches the number of children exactly, so
        nothing wraps into a second row and leaves dead space.
      */}
      <Reveal
        y={16}
        className="container-x grid grid-cols-1 gap-x-8 gap-y-10 py-16 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-12 xl:grid-cols-[1.3fr_0.85fr_1.1fr_0.9fr_1.15fr_1.35fr] xl:gap-x-10"
      >
        <div className="max-sm:order-1 sm:col-span-2 lg:col-span-3 xl:col-span-1">
          <Link href="/" aria-label={`${SITE.name} — home`} className="inline-block rounded-lg">
            <BrandMark />
          </Link>
          <div className="mt-7 max-w-sm">
            <p className="font-display text-[1.45rem] leading-tight text-brown">Sign up to our newsletter</p>
            <p className="mt-1.5 text-[0.92rem] text-muted">Can&apos;t get enough? Just subscribe to our newsletter</p>
            <LeadForm kind="newsletter" className="mt-4" />
          </div>
          <h2 className="mt-9 text-[0.95rem] font-semibold text-brown">Follow Astro Raj</h2>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1">
            {SITE.social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 items-center gap-1.5 text-[0.92rem] text-brown/80 transition-colors hover:text-terracotta sm:min-h-0 sm:py-1"
                >
                  {s.label}
                  <ArrowUpRight aria-hidden className="size-3.5 shrink-0 -translate-x-0.5 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <FooterNav title="Quick links" links={FOOTER_QUICK} className="max-sm:order-3" />
        <FooterNav title="Services" links={FOOTER_SERVICES} className="max-sm:order-4" />
        <FooterNav title="Free services" links={FOOTER_FREE} className="max-sm:order-5" />
        <FooterNav title="Prediction and remedies" links={FOOTER_MORE} className="max-sm:order-6" />

        <div className="max-sm:order-2 sm:col-span-2 lg:col-span-1">
          <h2 className="text-[0.95rem] font-semibold text-brown">Get in touch</h2>
          <ul className="mt-4 space-y-3.5 text-[0.92rem] leading-relaxed text-brown/80">
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <span>
                {SITE.india.street}, {SITE.india.city} - {SITE.india.postalCode}
              </span>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <span>
                <a href="tel:+911413599706" className="transition-colors hover:text-terracotta">0141-3599706</a>
                <br />
                <a href={`tel:${SITE.primaryTel}`} className="transition-colors hover:text-terracotta">{SITE.primaryDisplay}</a>
              </span>
            </li>
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <a href={`mailto:${SITE.email}`} className="break-words transition-colors hover:text-terracotta">{SITE.email}</a>
            </li>
          </ul>

        </div>
      </Reveal>

      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-6 pb-[calc(1.5rem+68px+env(safe-area-inset-bottom))] text-[0.82rem] text-muted sm:flex-row sm:items-center sm:justify-between tabbar-pad">
          <p>© {new Date().getFullYear()}, All rights reserved by: {SITE.copyright}</p>
          <p className="flex gap-5">
            <Link href="/disclaimer" className="transition-colors hover:text-terracotta">Disclaimer</Link>
            <Link href="/privacy-policy" className="transition-colors hover:text-terracotta">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
