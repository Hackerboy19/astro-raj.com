import Link from "next/link";
import { PAY_ITEMS } from "@/lib/payments/catalog";

function Section({ id, title, tint, children }: { id: string; title: string; tint?: boolean; children: React.ReactNode }) {
  return (
    <section className={tint ? "bg-sand py-20 sm:py-24" : "py-20 sm:py-24"} aria-labelledby={id}>
      <div className="container-x">
        <h2 id={id} className="display text-title sm:text-headline-lg">{title}</h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function Cards({ items }: { items: { title: string; text: string; href?: string; cta?: string }[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(260px,1fr))]">
      {items.map((i) => {
        const body = (
          <>
            <h3 className="font-display text-title-sm text-brown">{i.title}</h3>
            <p className="text-small text-muted">{i.text}</p>
            {i.cta && <span className="mt-auto pt-2 text-small font-semibold text-terracotta">{i.cta}</span>}
          </>
        );
        return (
          <li key={i.title} className="card">
            {i.href ? <Link href={i.href} className="flex h-full flex-col gap-3 p-6">{body}</Link> : <div className="flex h-full flex-col gap-3 p-6">{body}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export function Packages() {
  return (
    <Section id="pricing" title="Consultation fees" tint>
      <Cards
        items={PAY_ITEMS.filter((p) => p.unitAmountINR).map((p) => ({
          title: p.label,
          text: `INR ${p.unitAmountINR} ${p.unitLabel ?? "per session"}`,
          href: p.id === "consultation" ? "/request-consultation" : "/free-services/tarot-card-reading",
          cta: "Send a request",
        }))}
      />
    </Section>
  );
}

export function WhyChoose() {
  return (
    <Section id="why" title="Why choose Astro-Raj">
      <Cards
        items={[
          { title: "Founder-led", text: "A consultancy started by Mr. Rajesh Agarwal in Jaipur." },
          { title: "Fee stated up front", text: "The session fee is published before you send a request." },
          { title: "No automatic booking", text: "A time is confirmed only after Astro Raj has spoken to you." },
          { title: "Start free", text: "One Prashna Kundli question each day at no charge." },
        ]}
      />
    </Section>
  );
}

export function ReportsAndGuides() {
  return (
    <>
      <Section id="remedies" title="Reports and remedies" tint>
        <Cards
          items={[
            { title: "Remedies", text: "Browse traditional remedies by concern.", href: "/remedies", cta: "View remedies" },
            { title: "Spiritual products", text: "See the products listed in the store.", href: "/store", cta: "Visit store" },
            { title: "Personal guidance", text: "Ask about a reading prepared for your question.", href: "/request-consultation", cta: "Send a request" },
          ]}
        />
      </Section>
      <Section id="guides" title="Learn before you consult">
        <Cards
          items={[
            { title: "Indian astrology", text: "How horoscope guidance is approached.", href: "/services/indian-astrology", cta: "Read" },
            { title: "Vastu consultancy", text: "Spaces and the five elements.", href: "/services/vastu-consultancy", cta: "Read" },
            { title: "Career astrology", text: "Looking at career paths through a horoscope.", href: "/services/career-astrology", cta: "Read" },
          ]}
        />
      </Section>
    </>
  );
}

const FAQS = [
  ["How much is a consultation?", "INR 500 per session, paid before the session."],
  ["Is my time booked when I send a request?", "No. Astro Raj calls you to confirm an available time."],
  ["Do I need birth details to request a call?", "No. Your name, mobile number and concern are enough to request."],
  ["Is there a free option?", "You can ask one Prashna Kundli question each day. The reply is sent by email."],
];

export function Faq() {
  return (
    <Section id="faq" title="Common questions" tint>
      <div className="max-w-3xl divide-y divide-line border-y border-line">
        {FAQS.map(([q, a]) => (
          <details key={q}>
            <summary className="cursor-pointer py-5 text-lead font-medium">{q}</summary>
            <p className="pb-5 text-muted">{a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
