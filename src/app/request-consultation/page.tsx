import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import Link from "next/link";
import { PAY_ITEMS } from "@/lib/payments/catalog";
import { PageHero } from "@/components/content/PageHero";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Reveal } from "@/components/motion/Motion";
import { JsonLd, breadcrumbSchema } from "@/lib/seo";
import { SITE, whatsappLink } from "@/lib/site";

export const metadata: Metadata = {
  title: "Request an On-Call Consultation",
  description: "Request a personal on-call astrology consultation with Astro Raj. Share your concern and preferred time; availability is confirmed by phone.",
  alternates: { canonical: "/request-consultation" },
};

const fee = PAY_ITEMS.find((i) => i.id === "consultation")!;

// Consultation transparency: everything a visitor should know before sending the form.
const BEFORE: [string, React.ReactNode][] = [
  ["What you are requesting", "A call back from Astro Raj to arrange a personal on-call consultation. It is a request, not a booked appointment."],
  ["What we need", "Your name, mobile number and the concern you need guidance on. A preferred date and time and an email are optional. No birth details are needed to send a request."],
  ["How availability is confirmed", "Astro Raj calls you on the number you give and agrees a time that is actually available. Nothing is confirmed until you have spoken."],
  ["After confirmation", `astro-raj.com states a fee of INR ${fee.unitAmountINR} per consultancy session, paid before the session. Your consultation then takes place on the call.`],
  ["Your details", <>Used only to respond to this request and seen only by authorised Astro Raj staff. See the <Link key="p" href="/privacy-policy" className="link-underline text-terracotta">privacy policy</Link>.</>],
];

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Request a Consultation", path: "/request-consultation" },
];



export default function RequestConsultationPage() {
  return (
    <>
      <PageHero
        title="Request a Consultation"
        crumbs={crumbs}
        kicker="On-call consultation"
        intro="Tell us what you would like guidance on and when you would prefer to speak. Astro Raj will call you to confirm a time."
      />
      <div className="container-x grid grid-cols-1 gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <Reveal>
          <div className="rounded-[6px] border border-line bg-warm p-6 sm:p-10">
            <EnquiryForm
              kind="consultation"
              withSchedule
              email="optional"
              serviceChips={["Indian Astrology Services", "Vastu Consultancy", "Career Astrology", "Relationship Solutions"]}
              submitLabel="Request a Consultation"
              formName="consultation_page"
            />
          </div>
        </Reveal>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
          <Reveal delay={0.1}>
            <h2 className="font-display text-[1.8rem] leading-tight text-brown">Before you send</h2>
            <dl className="mt-5 divide-y divide-line border-y border-line">
              {BEFORE.map(([k, v]) => (
                <div key={k} className="py-4">
                  <dt className="text-[0.75rem] font-medium uppercase tracking-[0.16em] text-muted">{k}</dt>
                  <dd className="mt-1.5 text-[0.92rem] leading-relaxed text-brown/85">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={0.15} className="mt-8 rounded-[6px] bg-sand p-6">
            <p className="text-sm font-semibold text-brown">Prefer to speak now?</p>
            <div className="mt-4 flex flex-col gap-2.5">
              <a href={`tel:${SITE.primaryTel}`} className="btn-primary w-full">
                <Phone className="size-4" aria-hidden /> Call Now
              </a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp Now
              </a>
            </div>
          </Reveal>
        </aside>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
