import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Faq, Packages, ReportsAndGuides, WhyChoose } from "@/components/home/HomeSections";
import { JsonLd } from "@/lib/seo";
import { Hero } from "@/components/home/Hero";
import { FeedbackQuotes } from "@/components/home/FeedbackQuotes";
import { ServiceIndex, type IndexItem } from "@/components/home/ServiceIndex";
import { ProcessLine } from "@/components/home/ProcessLine";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Reveal } from "@/components/motion/Motion";
import { SectionLabel } from "@/components/decor/SectionLabel";
import { pageByRoute, testimonials } from "@/lib/content";
import { PAY_ITEMS } from "@/lib/payments/catalog";
import { SITE, whatsappLink } from "@/lib/site";

// Four grouped categories, each with its own existing page. One-line descriptions are shortened from
// each page's own text on astro-raj.com (meaning unchanged). The full list stays on /services.
const SERVICES: IndexItem[] = [
  {
    route: "/services/indian-astrology",
    title: "Indian Astrology",
    text: "Answers from Indian astrology and your horoscope for the questions and hurdles life brings.",
  },
  {
    route: "/services/vastu-consultancy",
    title: "Vastu Consultancy",
    text: "Placing home, office and factory spaces to benefit from the five elements — space, air, fire, water and earth.",
  },
  {
    route: "/services/career-astrology",
    title: "Career Astrology",
    text: "Guidance on choosing the right career path, by analysing your career horoscope.",
  },
  {
    route: "/services/relationship-solutions",
    title: "Relationship Solutions",
    text: "Guidance and traditional remedies for love, marriage and family issues.",
  },
].map((s) => {
  const p = pageByRoute(s.route);
  const img = p?.blocks.find((b) => b.type === "img") as { src: string; alt: string } | undefined;
  return { ...s, image: img ? { src: img.src, alt: img.alt || s.title } : undefined };
});

const fee = PAY_ITEMS.find((i) => i.id === "consultation")!;

export default function HomePage() {
  return (
    <>
      {/* 1 — Introduction */}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Person", name: "Rajesh Agarwal", alternateName: "Astro-Raj", jobTitle: SITE.tagline, worksFor: { "@type": "Organization", name: SITE.name } }} />
      <Hero />

      <dl className="bg-brown text-warm">
        <div className="container-x grid gap-6 py-7 sm:grid-cols-3">
          {[
            [`INR ${fee.unitAmountINR} per session`, "Paid before the consultation"],
            ["One free question daily", "Prashna Kundli, reply by email"],
            [`Office in ${SITE.india.city}`, SITE.india.street],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="font-display text-title-sm leading-tight">{k}</dt>
              <dd className="mt-1 text-small text-warm/75">{v}</dd>
            </div>
          ))}
        </div>
      </dl>

      {/* 2 — About Astro Raj: who provides the service (source: about-us.php, index.php) */}
      <section className="relative border-t border-line py-24 sm:py-32" aria-labelledby="about">
        <div className="container-x grid grid-cols-12 gap-y-12 lg:gap-x-10">
          <Reveal className="col-span-12 lg:col-span-4">
            <SectionLabel>About Astro Raj</SectionLabel>
            <div className="relative mt-10 hidden aspect-square w-[min(100%,300px)] lg:block">
              <span aria-hidden className="absolute -inset-3 rounded-full border border-gold/45" />
              <Image src="/media/astro-raj-portrait-phone.png" alt={`${SITE.founder} on a consultation call`} width={760} height={760} sizes="300px" className="relative h-full w-full rounded-full object-cover" />
            </div>
          </Reveal>
          <div className="col-span-12 lg:col-span-8">
            <Reveal>
              <h2 id="about" className="display text-title leading-[1.08] sm:text-headline-lg">
                An online astrology consultancy started by {SITE.founder}, known as Astro-Raj.
              </h2>
            </Reveal>
            <Reveal delay={0.08} className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-12">
              <p className="text-body leading-[1.8] text-brown/85">
                Astro Raj uses the fundamentals of ancient Vedic astrology to offer guidance on the problems people bring,
                based on the relationship between the movements of celestial bodies and our lives.
              </p>
              <div className="flex items-start gap-5 sm:block">
                <Image src="/media/astro-raj-portrait-phone.png" alt="" width={760} height={760} sizes="88px" className="size-[88px] shrink-0 rounded-full object-cover lg:hidden" />
                <dl className="space-y-4 text-body">
                  <div>
                    <dt className="text-label text-muted">Practice</dt>
                    <dd className="mt-1 text-brown">{SITE.tagline}</dd>
                  </div>
                  <div>
                    <dt className="text-label text-muted">Office</dt>
                    <dd className="mt-1 text-brown">{SITE.india.street}, {SITE.india.city} {SITE.india.postalCode}</dd>
                  </div>
                </dl>
              </div>
            </Reveal>
            <Reveal delay={0.12} className="mt-10">
              <Link href="/about" className="link-underline group inline-flex items-center gap-2 text-body font-semibold text-brown">
                Read about Astro Raj
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 4 — Core services: four categories as an editorial index */}
      <section className="py-24 sm:py-32" aria-labelledby="services">
        <div className="container-x">
          <div className="grid grid-cols-12 gap-y-8 lg:gap-x-10">
            <Reveal className="col-span-12 lg:col-span-4">
              <SectionLabel>Services</SectionLabel>
            </Reveal>
            <Reveal className="col-span-12 flex flex-wrap items-end justify-between gap-6 lg:col-span-8">
              <h2 id="services" className="display max-w-[16ch] text-title leading-[1.08] sm:text-headline-lg">What people consult Astro Raj about</h2>
            </Reveal>
          </div>
          <ServiceIndex items={SERVICES} />
          <Reveal className="mt-10 flex justify-end">
            <Link href="/services" className="btn-ghost group">
              View All Services
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      <Packages />

      {/* 3 — How a consultation works: three stages, and the fee stated on astro-raj.com */}
      <section className="relative overflow-hidden bg-sand py-24 sm:py-32" aria-labelledby="process">
        <div className="container-x">
          <div className="grid grid-cols-12 gap-y-8 lg:gap-x-10">
            <Reveal className="col-span-12 lg:col-span-4">
              <SectionLabel>On-call consultation</SectionLabel>
            </Reveal>
            <Reveal className="col-span-12 lg:col-span-8">
              <h2 id="process" className="display text-title leading-[1.08] sm:text-headline-lg">
                How a consultation works
              </h2>
              <p className="mt-5 max-w-[52ch] text-body leading-[1.8] text-brown/80">
                Sending a request does not book an appointment. A time is confirmed only when Astro Raj has spoken to you.
              </p>
            </Reveal>
          </div>

          <ProcessLine
            steps={[
              { title: "Choose a service", text: "Pick the area you want guidance on, such as astrology, Vastu or career." },
              { title: "Send your enquiry", text: "Your name, mobile number, your concern and your consent to be contacted." },
              { title: "Suggest a time", text: "Add a preferred date and time. It is a preference, not a booking." },
              { title: "Hear back from Astro Raj", text: "We call to agree a time that is actually available." },
              { title: "Consult by phone", text: "At the agreed time, your consultation takes place on the call." },
            ]}
          />

          <Reveal className="mt-16 grid grid-cols-1 gap-8 border-t border-brown/15 pt-10 md:grid-cols-[1fr_auto] md:items-end">
            <dl className="grid grid-cols-1 gap-6 text-body sm:grid-cols-3 sm:gap-10">
              <div>
                <dt className="text-label text-muted">Fee</dt>
                <dd className="mt-1.5 text-brown">
                  <span className="font-display text-title-sm leading-none">INR {fee.unitAmountINR}</span> per consultancy session
                </dd>
              </div>
              <div>
                <dt className="text-label text-muted">When you pay</dt>
                <dd className="mt-1.5 text-brown">Before the session, as stated on astro-raj.com</dd>
              </div>
              <div>
                <dt className="text-label text-muted">What we ask</dt>
                <dd className="mt-1.5 text-brown">Name, mobile number and your concern. No birth details are needed to request.</dd>
              </div>
            </dl>
            <Link href="/request-consultation" className="btn-primary group self-start md:self-auto">
              Request a Consultation
              <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 5 — Free services: Prashna Kundli spotlight with its published conditions */}
      <section className="relative overflow-hidden border-y border-line bg-warm py-24 sm:py-32" aria-labelledby="prashna">
        <span aria-hidden className="pointer-events-none absolute -right-[0.08em] -top-[0.18em] select-none font-display text-[22rem] italic leading-none text-sand sm:text-[30rem]">?</span>
        <div className="container-x relative grid grid-cols-12 gap-y-12 lg:gap-x-10">
          <Reveal className="col-span-12 lg:col-span-4">
            <SectionLabel>Free services</SectionLabel>
          </Reveal>
          <div className="col-span-12 lg:col-span-8">
            <Reveal>
              <h2 id="prashna" className="display text-headline leading-[1.02] sm:text-headline-lg">
                Prashna Kundli — one question, free, every day.
              </h2>
              <p className="mt-6 max-w-[54ch] text-body leading-[1.8] text-brown/80">
                Prashna means question and Kundali means horoscope. Ask one question of your choice each day; it is
                answered from the minimal details you give, and the reply is sent to your email.
              </p>
            </Reveal>
            <Reveal delay={0.08} className="mt-10 grid grid-cols-1 gap-x-10 gap-y-6 border-t border-line pt-8 sm:grid-cols-3">
              {[
                ["Cost", "Free — no payment asked"],
                ["Limit", "One question per day"],
                ["Reply", "Sent to your email address"],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-label text-muted">{k}</p>
                  <p className="mt-1.5 text-brown">{v}</p>
                </div>
              ))}
            </Reveal>
            <Reveal delay={0.12} className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href="/free-services/prashna-kundali#enquire" className="btn-primary group">
                Ask Your Free Question
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link href="/request-consultation" className="link-underline text-body font-medium text-brown">
                Need more than one answer? Request a consultation
              </Link>
            </Reveal>
            <Reveal delay={0.16} className="mt-14">
              <p className="text-label text-muted">Also offered</p>
              <ul className="mt-3 divide-y divide-line border-y border-line">
                {[
                  { href: "/free-services/tarot-card-reading", title: "Tarot Card Reading", note: "Request free; astro-raj.com lists INR 500 per card" },
                  { href: "/free-services/daily-horoscope", title: "Daily Horoscope", note: "Prepared on your zodiac sign" },
                ].map((f) => (
                  <li key={f.href}>
                    <Link href={f.href} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                      <span className="font-display text-title-sm text-brown transition-colors group-hover:text-terracotta">{f.title}</span>
                      <span className="flex items-center gap-2 text-small text-muted">
                        {f.note}
                        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      <WhyChoose />

      {/* 6 — Customer feedback (all published feedback is about predictions) */}
      <section className="py-24 sm:py-32" aria-labelledby="feedback">
        <div className="container-x grid grid-cols-12 gap-y-10 lg:gap-x-10">
          <Reveal className="col-span-12 lg:col-span-4">
            <SectionLabel>Customer feedback</SectionLabel>
            <h2 id="feedback" className="display mt-6 text-title leading-[1.1] sm:text-headline">From prediction customers</h2>
            <p className="mt-3 max-w-[34ch] text-small leading-relaxed text-muted">
              Feedback as published on astro-raj.com, shown word for word. All of it is about Astro Raj&apos;s predictions.
            </p>
          </Reveal>
          <div className="col-span-12 lg:col-span-8">
            <FeedbackQuotes items={testimonials} />
            <Link href="/reviews" className="link-underline mt-8 inline-flex items-center gap-2 text-small font-medium text-brown">
              Read all feedback <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <ReportsAndGuides />
      <Faq />

      {/* 7 — Callback and contact */}
      <section id="callback" className="scroll-mt-28 bg-brown py-24 text-warm sm:py-32" aria-labelledby="cta" data-track-location="home_callback">
        <div className="container-x grid grid-cols-12 gap-y-14 lg:gap-x-16">
          <Reveal className="col-span-12 lg:col-span-5">
            <SectionLabel tone="light">Contact</SectionLabel>
            <h2 id="cta" className="mt-8 font-display text-headline font-semibold leading-[1.04] sm:text-headline-lg">Request a callback</h2>
            <p className="mt-5 max-w-[40ch] text-body leading-[1.8] text-warm/75">
              Leave your name, number and a line about your concern. Astro Raj will call you back. Or reach us directly:
            </p>
            <ul className="mt-10 space-y-5 text-body">
              <li>
                <a href={`tel:${SITE.primaryTel}`} className="group flex items-center gap-4">
                  <span className="grid size-11 place-items-center rounded-full border border-warm/25 transition-colors group-hover:border-gold group-hover:bg-warm/5"><Phone className="size-4" aria-hidden /></span>
                  <span><span className="block text-label text-warm/55">Call</span>{SITE.primaryDisplay}</span>
                </a>
              </li>
              <li>
                <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-4">
                  <span className="grid size-11 place-items-center rounded-full border border-warm/25 transition-colors group-hover:border-gold group-hover:bg-warm/5"><MessageCircle className="size-4" aria-hidden /></span>
                  <span><span className="block text-label text-warm/55">WhatsApp</span>{SITE.primaryDisplay}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`} className="group flex items-center gap-4">
                  <span className="grid size-11 place-items-center rounded-full border border-warm/25 transition-colors group-hover:border-gold group-hover:bg-warm/5"><Mail className="size-4" aria-hidden /></span>
                  <span><span className="block text-label text-warm/55">Email</span>{SITE.email}</span>
                </a>
              </li>
              <li className="flex items-center gap-4 text-warm/75">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-warm/25"><MapPin className="size-4" aria-hidden /></span>
                <span>{SITE.india.street}, {SITE.india.city} {SITE.india.postalCode}</span>
              </li>
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="col-span-12 rounded-panel bg-ivory p-6 text-brown sm:p-10 lg:col-span-7">
            <EnquiryForm
              kind="callback"
              idPrefix="cb"
              serviceChips={SERVICES.map((s) => s.title === "Indian Astrology" ? "Indian Astrology Services" : s.title)}
              callTime
              concernLabel="Your concern or topic"
              concernRequired
              withMessage={false}
              submitLabel="Request Callback"
              formName="home_callback"
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
