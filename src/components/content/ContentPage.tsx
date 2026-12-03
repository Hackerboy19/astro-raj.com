import Link from "next/link";
import { ArrowUpRight, Clock3, Mail, MessageCircle, Phone, ShieldAlert } from "lucide-react";
import { BlockRenderer } from "./BlockRenderer";
import { PageHero, type Crumb } from "./PageHero";
import { LeadForm } from "@/components/forms/LeadForm";
import { Reveal } from "@/components/motion/Motion";
import type { SourcePage } from "@/lib/content";
import { predictionNotices } from "@/lib/content";
import { SITE, whatsappLink } from "@/lib/site";
import { JsonLd, breadcrumbSchema } from "@/lib/seo";

export function ContentPage({ page, crumbs, related, eyebrow }: { page: SourcePage; crumbs: Crumb[]; related?: { label: string; href: string }[]; eyebrow?: string }) {
  const empty = page.blocks.filter((b) => b.type !== "img").length === 0;
  return (
    <>
      <PageHero title={page.h1} crumbs={crumbs} eyebrow={eyebrow} />
      <div className="container-x grid grid-cols-1 gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <article className="min-w-0">
          {empty ? <PendingContent /> : <BlockRenderer blocks={page.blocks} />}
          {page.section === "predictions" && predictionNotices.length > 0 && (
            <aside className="mt-14 space-y-3 rounded-2xl border border-gold/30 bg-sand/60 p-6 text-sm leading-relaxed text-brown/85">
              <p className="flex items-center gap-2 font-semibold text-brown">
                <ShieldAlert className="size-4 text-terracotta" aria-hidden /> Please note
              </p>
              {predictionNotices.map((n) => (
                <p key={n}>{n}</p>
              ))}
            </aside>
          )}
        </article>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
          <Reveal className="card overflow-hidden">
            <div className="bg-brown px-6 py-5 text-warm">
              <p className="font-display text-2xl">Book your Appointment</p>
              <p className="mt-1 text-sm text-warm/70">Call, WhatsApp or e-mail Astro Raj</p>
            </div>
            <div className="space-y-2 p-4">
              <ContactRow href={`tel:${SITE.primaryTel}`} icon={<Phone className="size-4" />} label="Call" value={SITE.primaryDisplay} />
              <ContactRow href={whatsappLink()} external icon={<MessageCircle className="size-4" />} label="WhatsApp" value={SITE.primaryDisplay} />
              <ContactRow href={`mailto:${SITE.email}`} icon={<Mail className="size-4" />} label="Mail" value={SITE.email} />
            </div>
            <div className="border-t border-brown/[0.07] p-5">
              <p className="text-sm font-semibold text-brown">Submit Your Phone No. and We will Call You</p>
              <LeadForm kind="callback" className="mt-3" />
            </div>
          </Reveal>

          {related && related.length > 0 && (
            <Reveal delay={0.1} className="card mt-6 p-5">
              <p className="eyebrow mb-3">Explore more</p>
              <ul className="space-y-1">
                {related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="group flex items-center justify-between rounded-lg px-2 py-2 text-sm text-brown transition-colors hover:bg-sand hover:text-terracotta">
                      {r.label}
                      <ArrowUpRight className="size-4 opacity-0 transition-all group-hover:opacity-100" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </aside>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}

function ContactRow({ href, icon, label, value, external }: { href: string; icon: React.ReactNode; label: string; value: string; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-sand"
    >
      <span className="grid grid-cols-1 size-9 place-items-center rounded-full bg-sand text-terracotta transition-colors group-hover:bg-terracotta group-hover:text-warm">{icon}</span>
      <span className="min-w-0">
        <span className="block text-[0.7rem] uppercase tracking-[0.16em] text-muted">{label}</span>
        <span className="block truncate text-sm font-medium text-brown">{value}</span>
      </span>
    </a>
  );
}

/** Shown when the source page has a title but no body content to migrate. */
export function PendingContent({ note }: { note?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-brown/20 bg-warm p-10 text-center">
      <Clock3 className="mx-auto size-8 text-gold" aria-hidden />
      <p className="display mt-4 text-2xl">Content coming soon</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted">{note || "Details for this page are being prepared. For information, please call or WhatsApp us."}</p>
      <a href={`tel:${SITE.primaryTel}`} className="btn-primary mt-6">
        <Phone className="size-4" aria-hidden /> {SITE.primaryDisplay}
      </a>
    </div>
  );
}
