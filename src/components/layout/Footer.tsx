import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE, whatsappLink } from "@/lib/site";
import { BrandMark } from "./Header";
import { LeadForm } from "@/components/forms/LeadForm";
import { Reveal } from "@/components/motion/Motion";
import { SocialIcons } from "./SocialIcons";

const EXPLORE = [
  { label: "About Astro Raj", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Free Services", href: "/free-services" },
  { label: "Predictions", href: "/predictions" },
  { label: "Remedies", href: "/remedies" },
  { label: "Shop", href: "/store" },
  { label: "Customer feedback", href: "/reviews" },
];
const HELP = [
  { label: "Request a consultation", href: "/request-consultation" },
  { label: "Contact", href: "/contact" },
  { label: "Payment", href: "/payment" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Disclaimer", href: "/disclaimer" },
];

function Group({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-[0.8rem] font-medium uppercase tracking-[0.18em] text-muted">{title}</h2>
      <ul className="mt-5 space-y-1">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="link-underline inline-block py-1.5 text-[0.95rem] text-brown">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Four balanced groups: brand + newsletter, explore, help, contact. Separate copyright bar. */
export function Footer() {
  return (
    <footer className="relative mt-0 bg-sand">
      <div aria-hidden className="h-px w-full bg-gradient-to-r from-transparent via-gold/60 to-transparent" />
      <Reveal y={16} className="container-x grid grid-cols-1 gap-x-10 gap-y-12 py-20 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.9fr_1.1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" aria-label={`${SITE.name} — home`} className="inline-block rounded-lg">
            <BrandMark />
          </Link>
          <p className="mt-6 max-w-[34ch] font-display text-[1.4rem] leading-snug text-brown">
            Online astrology consultancy started by {SITE.founder}, {SITE.india.city}.
          </p>
          <div className="mt-8 max-w-sm">
            <p className="text-[0.95rem] font-medium text-brown">Newsletter</p>
            <p className="mt-1 text-[0.88rem] text-muted">Occasional updates from Astro Raj by email.</p>
            <LeadForm kind="newsletter" className="mt-3" />
          </div>
        </div>

        <Group title="Explore" links={EXPLORE} />
        <Group title="Help" links={HELP} />

        <div>
          <h2 className="text-[0.8rem] font-medium uppercase tracking-[0.18em] text-muted">Contact</h2>
          <ul className="mt-5 space-y-4 text-[0.95rem] text-brown">
            <li>
              <span className="block text-[0.8rem] text-muted">Call or WhatsApp</span>
              <a href={`tel:${SITE.primaryTel}`} className="link-underline">{SITE.primaryDisplay}</a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="ml-3 inline-flex items-center gap-0.5 text-[0.85rem] text-olive hover:underline">
                WhatsApp <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </li>
            <li>
              <span className="block text-[0.8rem] text-muted">Office phone</span>
              <a href="tel:+911413599706" className="link-underline">0141-3599706</a>
            </li>
            <li>
              <span className="block text-[0.8rem] text-muted">Email</span>
              <a href={`mailto:${SITE.email}`} className="link-underline break-words">{SITE.email}</a>
            </li>
            <li>
              <span className="block text-[0.8rem] text-muted">Office</span>
              <address className="not-italic leading-relaxed">{SITE.india.street}, {SITE.india.city} {SITE.india.postalCode}</address>
            </li>
          </ul>
          <SocialIcons className="mt-7" />
        </div>
      </Reveal>

      <div className="border-t border-brown/10 bg-sand-deep/40">
        <div className="container-x flex flex-col gap-2 py-6 text-[0.82rem] text-muted sm:flex-row sm:items-center sm:justify-between tabbar-pad">
          <p>© {new Date().getFullYear()} {SITE.copyright}. All rights reserved.</p>
          <p className="flex gap-6">
            <Link href="/privacy-policy" className="hover:text-terracotta">Privacy Policy</Link>
            <Link href="/disclaimer" className="hover:text-terracotta">Disclaimer</Link>
            <Link href="/contact" className="hover:text-terracotta">Contact</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
