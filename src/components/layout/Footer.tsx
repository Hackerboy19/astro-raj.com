import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FOOTER_FREE, FOOTER_MORE, FOOTER_QUICK, FOOTER_SERVICES } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { BrandMark } from "./Header";
import { Reveal } from "@/components/motion/Motion";
import { LeadForm } from "@/components/forms/LeadForm";

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line bg-sand">
      <Reveal y={16} className="container-x grid grid-cols-1 gap-x-8 gap-y-12 py-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div className="sm:col-span-2 xl:col-span-2">
          <Link href="/" aria-label={`${SITE.name} — home`} className="inline-block rounded-lg">
            <BrandMark />
          </Link>
          <div className="mt-8">
            {/* Newsletter, as offered on astro-raj.com */}
            <p className="font-display text-[1.45rem] text-brown">Sign up to our newsletter</p>
            <p className="mt-1 text-sm text-muted">Can&apos;t get enough? Just subscribe to our newsletter</p>
            <LeadForm kind="newsletter" className="mt-4" />
          </div>
        </div>

        <FooterList title="Quick links" links={FOOTER_QUICK} />
        <FooterList title="Services" links={FOOTER_SERVICES} />
        <FooterList title="Free services" links={FOOTER_FREE} />
        <FooterList title="Prediction and remedies" links={FOOTER_MORE} />

        <div className="sm:col-span-2 xl:col-span-1">
          <h2 className="mb-4 text-sm font-semibold text-brown">Get in touch</h2>
          <ul className="space-y-3 text-sm text-brown/85">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <span>
                {SITE.india.street}, {SITE.india.city} - {SITE.india.postalCode}
              </span>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <span>
                <a href="tel:+911413599706" className="hover:text-terracotta">0141-3599706</a>,{" "}
                <a href={`tel:${SITE.primaryTel}`} className="hover:text-terracotta">{SITE.primaryDisplay}</a>
              </span>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <a href={`mailto:${SITE.email}`} className="break-all hover:text-terracotta">{SITE.email}</a>
            </li>
          </ul>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Social media">
            {SITE.social.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-block rounded-full border border-brown/15 px-3 py-1.5 text-xs font-medium text-brown transition-colors hover:border-terracotta hover:text-terracotta">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
      <div className="border-t border-line">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()}, All rights reserved by: {SITE.copyright}</p>
          <p>
            <Link href="/disclaimer" className="hover:text-terracotta">Disclaimer</Link>
            <span className="mx-2" aria-hidden>·</span>
            <Link href="/privacy-policy" className="hover:text-terracotta">Privacy Policy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterList({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="mb-4 text-sm font-semibold text-brown">{title}</h2>
      <ul className="space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="group inline-flex items-center gap-1.5 text-sm text-brown/85 transition-colors hover:text-terracotta">
              <span className="h-px w-0 bg-terracotta transition-all duration-300 group-hover:w-3" aria-hidden />
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
