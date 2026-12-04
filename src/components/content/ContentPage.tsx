import Image from "next/image";
import Link from "next/link";
import { Archive, Clock3, Mail, MessageCircle, Phone, ShieldAlert, Stethoscope } from "lucide-react";
import { BlockRenderer } from "./BlockRenderer";
import { PageHero, type Crumb } from "./PageHero";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Reveal } from "@/components/motion/Motion";
import type { SourcePage } from "@/lib/content";
import { predictionNotices } from "@/lib/content";
import { SITE, whatsappLink } from "@/lib/site";
import { enquirableServices } from "@/lib/forms/services";
import { PRASHNA, TAROT } from "@/lib/forms/options";
import { JsonLd, breadcrumbSchema, serviceSchema } from "@/lib/seo";

/** Brief §8/§13: remedy and health pages must not read as medical treatment. */
const HEALTH_SLUGS = /health-problem-solutions|back-pain|blood-pressure|pregnancy|constipation|improper-sleep|mental-relaxation|psychology|stress|sex-problem/;
const showHealthNotice = (page: SourcePage) => page.section === "remedies" || HEALTH_SLUGS.test(page.slug);

export function ContentPage({ page, crumbs, related, portrait }: { page: SourcePage; crumbs: Crumb[]; related?: { label: string; href: string }[]; portrait?: { src: string; alt: string } }) {
  const empty = page.blocks.filter((b) => b.type !== "img").length === 0;
  // Services, free services and remedies take a booking/enquiry form. Prediction pages keep the
  // simple call-back request, since the source sells those over call and WhatsApp only.
  const enquirable = page.section === "services" || page.section === "free" || page.section === "remedies";
  return (
    <>
      <PageHero title={page.h1} crumbs={crumbs} />
      <div className="container-x grid grid-cols-1 gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <article className="min-w-0">
          {page.archive && (
            <aside className="mb-10 flex gap-3 rounded-xl border border-line bg-sand/60 p-5 text-sm leading-relaxed text-brown/85">
              <Archive className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <p>
                Archive page. This content was published on astro-raj.com for a past tournament season
                {page.latestYear ? ` (latest season referenced: ${page.latestYear})` : ""} and is kept for reference. For
                current matches, please call or WhatsApp us.
              </p>
            </aside>
          )}
          {portrait && (
            <figure className="mb-10 w-[min(100%,260px)] sm:float-right sm:ml-8 sm:mb-6">
              <Image src={portrait.src} alt={portrait.alt} width={760} height={760} sizes="260px" className="h-auto w-full" />
            </figure>
          )}
          {empty ? <PendingContent /> : <BlockRenderer blocks={page.blocks} />}
          {showHealthNotice(page) && (
            <aside className="mt-14 flex gap-3 rounded-xl border border-olive/30 bg-olive/[0.06] p-6 text-sm leading-relaxed text-brown/85">
              <Stethoscope className="mt-0.5 size-4 shrink-0 text-olive" aria-hidden />
              <p>
                Astro Raj offers astrological guidance and traditional remedies. This is not medical advice, diagnosis or
                treatment, and it is not a substitute for care from a qualified doctor. Please consult a healthcare
                professional about any medical condition.
              </p>
            </aside>
          )}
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
          <Reveal className="card overflow-hidden" data-track-location="page_sidebar" data-service={page.label}>
            <div className="bg-brown px-6 py-5 text-warm">
              <p className="font-display text-[1.7rem] leading-tight">Book your appointment</p>
              <p className="mt-1.5 text-sm text-warm/70">Astro Raj answers on the phone and on WhatsApp.</p>
            </div>
            <div className="space-y-2 p-4">
              <ContactRow href={`tel:${SITE.primaryTel}`} icon={<Phone className="size-4" />} label="Call" value={SITE.primaryDisplay} />
              <ContactRow href={whatsappLink(`Hello Astro Raj, I would like to enquire about ${page.label}.`)} external icon={<MessageCircle className="size-4" />} label="WhatsApp" value={SITE.primaryDisplay} />
              <ContactRow href={`mailto:${SITE.email}`} icon={<Mail className="size-4" />} label="Mail" value={SITE.email} />
            </div>
            {page.section === "free" ? (
              <div id="enquire" className="scroll-mt-28 border-t border-line p-5">
                <FreeServiceForm label={page.label} />
              </div>
            ) : enquirable ? (
              <div id="enquire" className="scroll-mt-28 border-t border-line p-5">
                <p className="text-sm font-semibold text-brown">Book / Enquire</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">Send your details and Astro Raj will call you back.</p>
                <div className="mt-4">
                  <EnquiryForm kind="service" service={page.label} compact submitLabel="Send enquiry" concernLabel="Your enquiry" formName="service_page" />
                </div>
              </div>
            ) : (
              <div id="enquire" className="scroll-mt-28 border-t border-line p-5">
                <p className="text-sm font-semibold text-brown">Submit Your Phone No. and We will Call You</p>
                <div className="mt-3">
                  <EnquiryForm kind="callback" compact idPrefix="cb" serviceOptions={enquirableServices()} concernLabel="What would you like guidance on?" concernRequired={false} withMessage={false} submitLabel="Request a call back" formName="prediction_callback" />
                </div>
              </div>
            )}
          </Reveal>

          {related && related.length > 0 && (
            <Reveal delay={0.1} className="card mt-6 p-5">
              <p className="mb-3 text-sm font-semibold text-brown">More in this section</p>
              <ul className="space-y-1">
                {related.map((r) => (
                  <li key={r.href}>
                    <Link href={r.href} className="block rounded-lg px-2 py-2 text-sm text-brown transition-colors hover:bg-sand hover:text-terracotta">
                      {r.label}

                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </aside>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      {(page.section === "services" || page.section === "free") && <JsonLd data={serviceSchema(page)} />}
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
        <span className="block text-xs text-muted">{label}</span>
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

/**
 * Free-service request forms. Fields follow astro-raj.com: Prashna Kundali asks "Question related to ?"
 * and replies by email; tarot is charged per card; Daily Horoscope is prepared on your zodiac sign.
 */
function FreeServiceForm({ label }: { label: string }) {
  if (label === PRASHNA) {
    return (
      <>
        <p className="text-sm font-semibold text-brown">Ask your free question</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">One free question a day. The reply is sent to your email address.</p>
        <div className="mt-4">
          <EnquiryForm kind="free_service" service={label} extra="prashna" email="required" compact concernLabel="Your question" withMessage={false} submitLabel="Send my question" formName="prashna_kundli" />
        </div>
      </>
    );
  }
  if (label === TAROT) {
    return (
      <>
        <p className="text-sm font-semibold text-brown">Request a tarot reading</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">astro-raj.com lists this reading at INR 500 per card. Astro Raj will confirm before any payment.</p>
        <div className="mt-4">
          <EnquiryForm kind="free_service" service={label} extra="tarot" email="required" compact concernLabel="Your question" withMessage={false} submitLabel="Send my request" formName="tarot" />
        </div>
      </>
    );
  }
  return (
    <>
      <p className="text-sm font-semibold text-brown">Request your {label.toLowerCase()}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">Prepared on your zodiac sign and sent to your email address.</p>
      <div className="mt-4">
        <EnquiryForm kind="free_service" service={label} email="required" compact concernLabel="Your zodiac sign and question" withMessage={false} submitLabel="Send my request" formName="daily_horoscope" />
      </div>
    </>
  );
}
