import type { Metadata } from "next";
import { CalendarClock, MessageCircle, Phone, PhoneCall, ShieldCheck } from "lucide-react";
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

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Request a Consultation", path: "/request-consultation" },
];

export const STEPS = [
  { icon: PhoneCall, title: "Request a consultation", text: "Send your details through the form, or call us directly." },
  { icon: MessageCircle, title: "Share your concern", text: "Tell Astro Raj what you would like guidance on." },
  { icon: CalendarClock, title: "Select a preferred time", text: "Suggest a date and time that suit you." },
  { icon: ShieldCheck, title: "Receive availability confirmation", text: "Astro Raj contacts you to confirm whether that time is available." },
  { icon: Phone, title: "Connect by phone", text: "Once confirmed, your consultation takes place on the call." },
];

export default function RequestConsultationPage() {
  return (
    <>
      <PageHero
        title="Request an On-Call Consultation"
        crumbs={crumbs}
        intro="Tell us what you would like guidance on and when you would prefer to speak. Astro Raj will contact you to confirm availability."
      />
      <div className="container-x grid grid-cols-1 gap-12 py-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
        <Reveal>
          <EnquiryForm withSchedule submitLabel="Request a Consultation" />
        </Reveal>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
          <Reveal delay={0.1} className="card p-6">
            <h2 className="font-display text-[1.5rem] leading-tight text-brown">How it works</h2>
            <ol className="mt-5 space-y-5">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-3.5">
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-sand font-display text-sm text-terracotta">{i + 1}</span>
                  <span>
                    <span className="block text-sm font-semibold text-brown">{s.title}</span>
                    <span className="mt-0.5 block text-[0.86rem] leading-relaxed text-muted">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={0.15} className="card mt-6 p-6">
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
