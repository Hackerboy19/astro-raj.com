import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MessageCircle, Phone } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { TestimonialCarousel } from "@/components/content/Testimonials";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { Ornament } from "@/components/decor/Ornament";
import { STEPS } from "@/lib/forms/steps";
import { excerpt, firstImage, pageByRoute, testimonials, type Block } from "@/lib/content";
import { SITE, whatsappLink } from "@/lib/site";
import { enquirableServices } from "@/lib/forms/services";

const home = pageByRoute("/")!;
const txt = (b: Block) => ("text" in b ? b.text : "");

// Hero rotating words, from the index.php headline ("Raise your" + Stars! / Business! / Career! / Love!)
const heroWords = home.blocks.filter((b) => b.type === "li").map(txt);

// Four high-level categories, each with its own page. The full list lives on /services.
const FEATURED = ["/services/indian-astrology", "/services/vastu-consultancy", "/services/career-astrology", "/services/relationship-solutions"];

const prashna = pageByRoute("/free-services/prashna-kundali")!;
const prashnaIntro = txt(prashna.blocks.find((b) => b.type === "p" && txt(b).startsWith("Astro-Raj provides"))!);
const prashnaWhat = txt(prashna.blocks.find((b) => b.type === "p" && txt(b).startsWith("The Prashna Kundali"))!);

export default function HomePage() {
  const featured = FEATURED.map((r) => pageByRoute(r)!).filter(Boolean);

  return (
    <>
      {/* 1 — Hero */}
      <Hero words={heroWords} />

      {/* 2 — On-call consultation: the primary conversion section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sand/0 via-sand to-sand/0 py-24" aria-labelledby="consult">
        <Ornament className="pointer-events-none absolute -right-40 top-1/2 size-[520px] -translate-y-1/2 text-gold/20" />
        <div className="container-x relative grid grid-cols-1 gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
          <Reveal>
            <h2 id="consult" className="display text-[2.6rem] leading-[1.05] sm:text-[3.2rem]">
              On-call astrology consultation
            </h2>
            <p className="mt-6 max-w-[46ch] text-[1.05rem] leading-[1.8] text-brown/85">
              Request a personal consultation for the matter you need guidance on, at a time that suits you. Astro Raj
              contacts you to confirm whether that time is available — nothing is booked until you have spoken.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/request-consultation" className="btn-primary group">
                Request On-Call Consultation
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
              <a href={`tel:${SITE.primaryTel}`} className="btn-ghost">
                <Phone className="size-4" aria-hidden /> Call Now
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ol className="relative space-y-6 border-l border-gold/35 pl-7">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative">
                  <span aria-hidden className="absolute -left-[37px] top-1 grid size-[26px] place-items-center rounded-full border border-gold/40 bg-ivory font-display text-[0.8rem] text-terracotta">
                    {i + 1}
                  </span>
                  <p className="font-display text-[1.3rem] leading-tight text-brown">{s.title}</p>
                  <p className="mt-1 text-[0.95rem] leading-relaxed text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* 3 — Other services: four categories only, full list on /services */}
      <section className="container-x py-24" aria-labelledby="services">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="services" className="display text-[2.6rem] sm:text-5xl">Other services</h2>
          <Link href="/services" className="btn-ghost group">
            View All Services
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
        </Reveal>
        <Stagger as="ul" className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => {
            const img = firstImage(p);
            return (
              <StaggerItem as="li" key={p.route} className="card group relative flex h-full flex-col p-3 transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-1 hover:border-gold/55 hover:shadow-lift">
                <Link href={p.route} className="flex flex-1 flex-col" aria-label={`${p.label} — explore`}>
                  <span className="relative block aspect-[16/10] overflow-hidden rounded-[2px] bg-sand">
                    {img && (
                      <Image
                        src={img.src}
                        alt={img.alt || p.label}
                        fill
                        sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                        className="object-cover [filter:saturate(0.88)_contrast(1.02)] transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]"
                      />
                    )}
                  </span>
                  <span className="flex flex-1 flex-col px-3 pb-2 pt-5">
                    <h3 className="display text-[1.35rem] leading-snug transition-colors group-hover:text-terracotta">{p.label}</h3>
                    <p className="mt-2 line-clamp-2 text-[0.9rem] leading-relaxed text-muted">{excerpt(p, 95)}</p>
                  </span>
                </Link>
                <span className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pb-2 pt-5 text-sm font-semibold">
                  <Link href={p.route} className="group/x inline-flex items-center gap-1.5 text-brown hover:text-terracotta">
                    Explore Services
                    <ArrowRight className="size-4 transition-transform duration-300 group-hover/x:translate-x-1" aria-hidden />
                  </Link>
                  <Link href={`${p.route}#enquire`} className="text-terracotta underline-offset-4 hover:underline">Enquire Now</Link>
                </span>
              </StaggerItem>
            );
          })}
        </Stagger>
      </section>

      {/* 4 — Prashna Kundli spotlight */}
      <section className="bg-brown py-24 text-warm" aria-labelledby="prashna">
        <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <Reveal>
            <p className="text-sm font-semibold text-gold">Free service</p>
            <h2 id="prashna" className="mt-3 font-display text-[2.6rem] font-semibold leading-[1.05] sm:text-5xl">Prashna Kundali</h2>
            <p className="mt-6 max-w-[48ch] leading-[1.8] text-warm/80">{prashnaIntro}</p>
            <p className="mt-4 max-w-[48ch] text-[0.95rem] leading-[1.8] text-warm/60">{prashnaWhat}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/free-services/prashna-kundali" className="btn bg-warm text-brown hover:bg-ivory">
                Ask your free question
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <Link href="/request-consultation" className="btn border border-warm/40 text-warm hover:bg-warm/10">
                Enquire about a consultation
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="relative mx-auto w-full max-w-[460px]">
            <span className="block overflow-hidden rounded-[3px] border border-warm/15">
              <Image
                src="/media/free-prashna-kundali-new3-36295a.jpg"
                alt="Free Prashna Kundali"
                width={476}
                height={376}
                sizes="(min-width: 1024px) 460px, 90vw"
                className="h-auto w-full [filter:saturate(0.8)]"
              />
            </span>
          </Reveal>
        </div>
      </section>

      {/* 5 — Customer reviews */}
      <section className="py-24" aria-labelledby="feedback">
        <Reveal className="container-x mb-10">
          <h2 id="feedback" className="display text-[2.6rem] sm:text-5xl">Customer feedback</h2>
        </Reveal>
        <div className="container-x">
          <TestimonialCarousel items={testimonials} />
        </div>
        <div className="container-x mt-8">
          <Link href="/reviews" className="btn-ghost group">
            Read all feedback
            <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </section>

      {/* 6 — Final contact */}
      <section id="callback" className="container-x scroll-mt-28 pb-10" aria-labelledby="cta" data-track-location="home_callback">
        <Reveal className="card grid grid-cols-1 gap-10 overflow-hidden p-7 sm:p-12 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
          <div>
            <h2 id="cta" className="display text-[2.4rem] leading-tight sm:text-[2.9rem]">Request a call back</h2>
            <p className="mt-4 max-w-[42ch] leading-relaxed text-muted">
              Leave your number with a line about your concern, and Astro Raj will call you back.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`tel:${SITE.primaryTel}`} className="btn-primary">
                <Phone className="size-4" aria-hidden /> Call Now
              </a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <MessageCircle className="size-4" aria-hidden /> WhatsApp Now
              </a>
            </div>
            <p className="mt-8 text-sm text-muted">
              <a href={`mailto:${SITE.email}`} className="transition-colors hover:text-terracotta">{SITE.email}</a>
            </p>
          </div>
          <div className="lg:border-l lg:border-line lg:pl-14">
            <EnquiryForm kind="callback" compact idPrefix="cb" serviceOptions={enquirableServices()} concernLabel="What would you like guidance on?" concernRequired={false} withMessage={false} submitLabel="Request a call back" formName="home_callback" />
          </div>
        </Reveal>
      </section>
    </>
  );
}
