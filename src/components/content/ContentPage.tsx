import Image from "next/image";
import Link from "next/link";
import { Archive, ArrowUpRight, Clock3, Mail, MessageCircle, Phone, ShieldAlert, Stethoscope } from "lucide-react";
import { BlockRenderer } from "./BlockRenderer";
import type { Crumb } from "./PageHero";
import { DetailHero, type HeroVariant } from "./DetailHero";
import { PAY_ITEMS } from "@/lib/payments/catalog";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Reveal } from "@/components/motion/Motion";
import type { SourcePage } from "@/lib/content";
import { predictionNotices } from "@/lib/content";
import { SITE, whatsappLink } from "@/lib/site";
import { PRASHNA, TAROT } from "@/lib/forms/options";
import { JsonLd, breadcrumbSchema, serviceSchema } from "@/lib/seo";

/** Brief §8/§13: remedy and health pages must not read as medical treatment. */
const HEALTH_SLUGS = /health-problem-solutions|back-pain|blood-pressure|pregnancy|constipation|improper-sleep|mental-relaxation|psychology|stress|sex-problem/;
const showHealthNotice = (page: SourcePage) => page.section === "remedies" || HEALTH_SLUGS.test(page.slug);

type Img = { src: string; alt: string; width?: number; height?: number };

/**
 * The Prashna Kundali page on astro-raj.com carries three "reviews" that name a different website
 * (akashvaani.com). They are not Astro Raj feedback, so they are not shown (flagged for the client).
 */
function withoutThirdPartyReviews(blocks: SourcePage["blocks"]) {
  const start = blocks.findIndex((b) => b.type === "p" && b.text.trim() === "Review");
  if (start < 0) return blocks;
  const end = blocks.findIndex((b, i) => i > start && b.type === "p" && b.text.startsWith("For any other query"));
  const slice = blocks.slice(start, end < 0 ? blocks.length : end);
  if (!slice.some((b) => "text" in b && /akash/i.test(b.text))) return blocks;
  return [...blocks.slice(0, start), ...(end < 0 ? [] : blocks.slice(end))];
}

const FREE_TERMS: Record<string, [string, string][]> = {
  [PRASHNA]: [["Cost", "Free"], ["Limit", "One question a day"], ["Reply", "Sent to your email"]],
  [TAROT]: [["To request", "Free to send"], ["Listed price", "INR 500 per card (astro-raj.com)"], ["Reply", "Sent to your email"]],
  "Daily Horoscope": [["Cost", "Free"], ["Based on", "Your zodiac sign"], ["Reply", "Sent to your email"]],
};

export function ContentPage({
  page,
  crumbs,
  related,
  portrait,
  position = 0,
}: {
  page: SourcePage;
  crumbs: Crumb[];
  related?: { label: string; href: string; image?: Img; text?: string }[];
  portrait?: { src: string; alt: string };
  /** Position within its section; alternates the hero composition so neighbouring pages differ. */
  position?: number;
}) {
  const blocks = withoutThirdPartyReviews(page.blocks);
  const empty = blocks.filter((b) => b.type !== "img").length === 0;
  const enquirable = page.section === "services" || page.section === "free" || page.section === "remedies";
  const legal = page.section === "page";
  const lead = blocks.find((b) => b.type === "img") as Img | undefined;
  const variant: HeroVariant =
    page.section === "free" ? "free" : page.section === "services" && lead ? (position % 2 === 0 ? "split" : "band") : "notice";
  const heroImage = variant === "split" || variant === "band" ? lead : undefined;
  // The opening paragraph becomes the hero intro (and is then not repeated in the body) when it is short enough.
  const firstPara = blocks.find((b) => b.type === "p" && b.text.length > 60) as { text: string } | undefined;
  const intro = !legal && firstPara && firstPara.text.length <= 340 ? firstPara.text : undefined;
  const bodyBlocks = intro ? blocks.filter((b) => b !== (firstPara as unknown)) : blocks;

  return (
    <>
      <DetailHero
        variant={variant}
        title={page.h1}
        label={page.label}
        intro={intro}
        crumbs={crumbs}
        image={heroImage ? { src: heroImage.src, alt: heroImage.alt || page.label, width: heroImage.width, height: heroImage.height } : undefined}
        terms={page.section === "free" ? FREE_TERMS[page.label] : undefined}
        ctaLabel={page.section === "free" ? "Make a request" : page.section === "predictions" ? "Request a call back" : legal ? "Contact us" : "Enquire Now"}
      />

      <div className="container-x grid grid-cols-1 gap-14 py-16 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-20 lg:py-20">
        <article className="min-w-0">
          {showHealthNotice(page) && (
            <aside className="mb-10 flex gap-3 border-l-2 border-olive/60 bg-olive/[0.06] px-5 py-4 text-[0.92rem] leading-relaxed text-brown/85">
              <Stethoscope className="mt-0.5 size-4 shrink-0 text-olive" aria-hidden />
              <p>
                Astro Raj offers astrological guidance and traditional remedies. This is not medical advice, diagnosis or
                treatment, and it is not a substitute for care from a qualified doctor. Please consult a healthcare
                professional about any medical condition.
              </p>
            </aside>
          )}
          {page.archive && (
            <aside className="mb-10 flex gap-3 border-l-2 border-gold/60 bg-sand/60 px-5 py-4 text-sm leading-relaxed text-brown/85">
              <Archive className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
              <p>
                Archive page. This content was published on astro-raj.com for a past tournament season
                {page.latestYear ? ` (latest season referenced: ${page.latestYear})` : ""} and is kept for reference. For
                current matches, please call or WhatsApp us.
              </p>
            </aside>
          )}
          {page.section === "predictions" && predictionNotices.length > 0 && (
            <aside className="mb-10 space-y-3 border-l-2 border-terracotta/50 bg-sand/60 px-5 py-4 text-sm leading-relaxed text-brown/85">
              <p className="flex items-center gap-2 font-semibold text-brown">
                <ShieldAlert className="size-4 text-terracotta" aria-hidden /> Please note
              </p>
              {predictionNotices.map((n) => (
                <p key={n}>{n}</p>
              ))}
            </aside>
          )}
          {portrait && (
            <figure className="mb-10 w-[min(100%,260px)] sm:float-right sm:ml-8 sm:mb-6">
              <Image src={portrait.src} alt={portrait.alt} width={760} height={760} sizes="260px" className="h-auto w-full rounded-full" />
            </figure>
          )}
          {empty ? <PendingContent /> : <BlockRenderer blocks={bodyBlocks} skipImage={heroImage?.src} />}

          {enquirable && <HowItWorks page={page} />}
        </article>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
          <Reveal className="rounded-[6px] border border-line bg-warm" data-track-location="page_sidebar" data-service={page.label}>
            <div id="enquire" className="scroll-mt-28 p-6">
              {page.section === "free" ? (
                <FreeServiceForm label={page.label} />
              ) : enquirable ? (
                <>
                  <p className="font-display text-[1.6rem] leading-tight text-brown">Enquire about {page.label}</p>
                  <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted">Three short fields. Astro Raj will call you back.</p>
                  <div className="mt-5">
                    <EnquiryForm kind="service" service={page.label} compact submitLabel="Send enquiry" concernLabel="Your enquiry" withMessage={false} formName="service_page" />
                  </div>
                </>
              ) : (
                <>
                  <p className="font-display text-[1.6rem] leading-tight text-brown">{legal ? "Questions?" : "Request a call back"}</p>
                  <p className="mt-1.5 text-[0.85rem] leading-relaxed text-muted">Leave your number and Astro Raj will call you back.</p>
                  <div className="mt-5">
                    <EnquiryForm kind="callback" compact idPrefix="cb" concernLabel="What would you like guidance on?" concernRequired={false} withMessage={false} submitLabel="Request a call back" formName={legal ? "page_callback" : "prediction_callback"} />
                  </div>
                </>
              )}
            </div>
            <div className="space-y-1 border-t border-line p-3">
              <ContactRow href={`tel:${SITE.primaryTel}`} icon={<Phone className="size-4" />} label="Call" value={SITE.primaryDisplay} />
              <ContactRow href={whatsappLink(`Hello Astro Raj, I would like to enquire about ${page.label}.`)} external icon={<MessageCircle className="size-4" />} label="WhatsApp" value={SITE.primaryDisplay} />
              <ContactRow href={`mailto:${SITE.email}`} icon={<Mail className="size-4" />} label="Email" value={SITE.email} />
            </div>
          </Reveal>
        </aside>
      </div>

      {related && related.length > 0 && <Related items={related.slice(0, 3)} section={crumbs[1]} />}

      <JsonLd data={breadcrumbSchema(crumbs)} />
      {(page.section === "services" || page.section === "free") && <JsonLd data={serviceSchema(page)} />}
    </>
  );
}

/** Consultation transparency: what is needed, how Astro Raj responds, and the fee astro-raj.com states. */
function HowItWorks({ page }: { page: SourcePage }) {
  const free = page.section === "free";
  const fee = PAY_ITEMS.find((i) => i.id === (page.label === TAROT ? "tarot" : "consultation"))!;
  const rows: [string, string][] = free
    ? [
        ["What you send", page.label === PRASHNA ? "Your name, mobile number, email, the topic of your question and the question itself." : "Your name, mobile number, email and your question."],
        ["How we respond", "Astro Raj prepares the reply and sends it to your email address."],
        ["Cost", page.label === TAROT ? `Sending a request is free. astro-raj.com lists the reading at INR ${fee.unitAmountINR} per card; nothing is charged without your agreement.` : "Free. No payment is asked."],
      ]
    : [
        ["What you send", "Your name, mobile number and a few words about your enquiry. No birth details are needed to enquire."],
        ["How we respond", "Astro Raj calls you back to understand what you need and to agree a time. Nothing is booked until you have spoken."],
        ["Fee", `astro-raj.com states INR ${fee.unitAmountINR} per consultancy session, paid before the session. Prices for other work are not listed — please ask on the call.`],
      ];
  return (
    <section className="mt-16 border-t border-brown/15 pt-10" aria-labelledby="how-to-request">
      <h2 id="how-to-request" className="display text-[2rem] leading-tight">How to request {page.label}</h2>
      <dl className="mt-6 divide-y divide-line border-y border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-1 gap-1 py-5 sm:grid-cols-[180px_1fr] sm:gap-6">
            <dt className="text-[0.78rem] font-medium uppercase tracking-[0.16em] text-muted">{k}</dt>
            <dd className="text-[0.98rem] leading-relaxed text-brown/90">{v}</dd>
          </div>
        ))}
      </dl>
      <a href="#enquire" className="btn-primary mt-8">{free ? "Make a request" : "Enquire Now"}</a>
    </section>
  );
}

function Related({ items, section }: { items: { label: string; href: string; image?: Img; text?: string }[]; section?: Crumb }) {
  return (
    <section className="border-t border-line bg-warm py-20" aria-labelledby="related">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="related" className="display text-[2.2rem] sm:text-[2.6rem]">Related {section?.name.toLowerCase() ?? "pages"}</h2>
          {section && (
            <Link href={section.path} className="link-underline text-[0.95rem] font-medium text-brown">
              View all {section.name.toLowerCase()}
            </Link>
          )}
        </div>
        <ul className="mt-10 grid grid-cols-1 gap-x-10 gap-y-10 md:grid-cols-3">
          {items.map((r) => (
            <li key={r.href}>
              <Link href={r.href} className="group block">
                <span className="plate block overflow-hidden">
                  <span className="relative block aspect-[16/9] overflow-hidden">
                    {r.image ? (
                      <Image src={r.image.src} alt="" fill sizes="(min-width: 768px) 30vw, 92vw" className="plate-img h-full object-cover transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]" />
                    ) : (
                      <span aria-hidden className="grid h-full place-items-center bg-sand font-display text-[4rem] italic text-gold/70">{r.label[0]}</span>
                    )}
                  </span>
                </span>
                <span className="mt-5 flex items-start justify-between gap-4">
                  <span className="font-display text-[1.55rem] leading-tight text-brown transition-colors group-hover:text-terracotta">{r.label}</span>
                  <ArrowUpRight className="mt-1.5 size-5 shrink-0 text-terracotta transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </span>
                {r.text && <span className="mt-2 line-clamp-2 block text-[0.92rem] leading-relaxed text-muted">{r.text}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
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
        <p className="font-display text-[1.6rem] leading-tight text-brown">Ask your free question</p>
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
        <p className="font-display text-[1.6rem] leading-tight text-brown">Request a tarot reading</p>
        <p className="mt-1 text-xs leading-relaxed text-muted">Free to send. astro-raj.com lists the reading at INR 500 per card; nothing is charged without your agreement.</p>
        <div className="mt-4">
          <EnquiryForm kind="free_service" service={label} extra="tarot" email="required" compact concernLabel="Your question" withMessage={false} submitLabel="Send my request" formName="tarot" />
        </div>
      </>
    );
  }
  return (
    <>
      <p className="font-display text-[1.6rem] leading-tight text-brown">Request your {label.toLowerCase()}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">Prepared on your zodiac sign and sent to your email address.</p>
      <div className="mt-4">
        <EnquiryForm kind="free_service" service={label} email="required" compact concernLabel="Your zodiac sign and question" withMessage={false} submitLabel="Send my request" formName="daily_horoscope" />
      </div>
    </>
  );
}
