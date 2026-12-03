import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { CardGrid } from "@/components/content/SectionRoutes";
import { TestimonialCarousel } from "@/components/content/Testimonials";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { Ornament } from "@/components/decor/Ornament";
import { excerpt, firstImage, pageByRoute, pagesIn, testimonials, type Block, type SourcePage } from "@/lib/content";
import { SITE, whatsappLink } from "@/lib/site";

const home = pageByRoute("/")!;
const about = pageByRoute("/about")!;
const txt = (b: Block) => ("text" in b ? b.text : "");

// Hero rotating words and intro: from the index.php hero ("Raise your" + Stars ! / Business ! / Career ! / Love !)
const heroWords = home.blocks.filter((b) => b.type === "li").map(txt);
const heroIntro = txt(home.blocks.find((b) => b.type === "p")!);

// The six feature teasers on index.php (h3 + paragraph), linked to their matching pages.
const TEASER_LINKS: Record<string, string> = {
  "Prashna Kundali Astrology": "/free-services/prashna-kundali",
  "TAROT CARD READING": "/free-services/tarot-card-reading",
  "Career Astrology": "/services/career-astrology",
  "Love Marriage Astrology and Tips": "/services/relationship-solutions",
  "Astrology Health Issues": "/services/health-problem-solutions",
  "Cricket Prediction": "/predictions/cricket-prediction",
};
const teasers = home.blocks.flatMap((b, i) => {
  if (b.type !== "h3" || !TEASER_LINKS[b.text]) return [];
  const next = home.blocks[i + 1];
  const href = TEASER_LINKS[b.text];
  const target = pageByRoute(href);
  return [{ title: b.text, text: next && next.type === "p" ? next.text : "", href, img: target ? firstImage(target) : undefined }];
});

const founderPara = txt(about.blocks.find((b) => b.type === "p" && txt(b).startsWith("Astro-Raj is an ONLINE"))!);

export default function HomePage() {
  const services = pagesIn("services");
  const free = pagesIn("free");
  // Promotional sections list ongoing prediction services only: past tournament pages are not
  // presented as current, and betting-tip pages are not promoted (brief §7/§13).
  const ongoing = pagesIn("predictions", { includeHidden: true }).filter((p) => !p.archive && !/betting/i.test(p.slug));
  const remedies = pagesIn("remedies");

  return (
    <>
      <Hero words={heroWords} intro={heroIntro} />

      {/* Teasers */}
      <section className="container-x py-20" aria-labelledby="teasers">
        <Reveal className="max-w-2xl">
          <h2 id="teasers" className="display text-[2.6rem] leading-tight sm:text-5xl">
            Online astrology services
          </h2>
        </Reveal>
        <Stagger as="ul" className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {teasers.map((t) => (
            <StaggerItem as="li" key={t.title}>
              <Link href={t.href} className="card group flex h-full flex-col p-7 transition-[border-color,box-shadow] duration-300 hover:border-gold/55 hover:shadow-lift">
                <h3 className="display text-[1.55rem] capitalize leading-snug transition-colors group-hover:text-terracotta">{t.title.toLowerCase()}</h3>
                <span aria-hidden className="mt-4 block h-px w-10 bg-gold/60 transition-all duration-300 group-hover:w-20" />
                <p className="mt-4 text-[0.95rem] leading-relaxed text-muted">{t.text}</p>
                <ArrowRight aria-hidden className="mt-6 size-5 self-start text-terracotta opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100" />
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Founder */}
      <section className="relative overflow-hidden bg-gradient-to-b from-sand/0 via-sand to-sand/0 py-28" aria-labelledby="founder">
        <Ornament className="pointer-events-none absolute -left-40 top-1/2 size-[520px] -translate-y-1/2 text-gold/20" />
        <div className="container-x relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="relative mx-auto w-full max-w-md">
            <figure className="relative mx-auto w-full max-w-[420px]">
              <Ornament className="pointer-events-none absolute -inset-[9%] text-gold/35" />
              <Image
                src="/media/astro-raj-portrait-phone.png"
                alt="Mr. Rajesh Agarwal, founder of Astro Raj"
                width={760}
                height={760}
                sizes="(min-width: 1024px) 420px, 80vw"
                className="relative h-auto w-full"
              />
            </figure>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 id="founder" className="display text-[2.6rem] leading-[1.05] sm:text-5xl">
              {SITE.founder}
              <span className="mt-2 block font-sans text-sm font-medium tracking-normal text-muted">Founder of Astro Raj Group</span>
            </h2>
            <p className="mt-7 max-w-[58ch] text-[1.05rem] leading-[1.8] text-brown/85">{founderPara}</p>
            <Link href="/about" className="btn-ghost group mt-9">About Astro-Raj<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section className="container-x py-24" aria-labelledby="services">
        <Reveal className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-9">
          <h2 id="services" className="display text-[2.6rem] sm:text-5xl">Our services</h2>
          <Link href="/services" className="btn-ghost group">All 14 services<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link>
        </Reveal>
        <div className="mt-12">
          <CardGrid pages={services.slice(0, 6)} />
        </div>
      </section>

      {/* Free services */}
      <section className="relative bg-brown py-24 text-warm before:absolute before:inset-x-0 before:-top-16 before:h-16 before:bg-gradient-to-b before:from-transparent before:to-brown before:content-['']" aria-labelledby="free">
        <div className="container-x">
          <Reveal className="max-w-2xl">
            <h2 id="free" className="font-display text-[2.6rem] font-semibold leading-tight sm:text-5xl">
              Three things you can ask for free
            </h2>
            <p className="mt-4 text-warm/70">One Prashna Kundali question a day, a tarot card reading and the daily horoscope.</p>
          </Reveal>
          <Stagger as="ul" className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {free.map((p) => {
              const img = firstImage(p);
              return (
                <StaggerItem as="li" key={p.route}>
                  <Link href={p.route} className="group block border-t border-warm/20 pt-6 transition-colors hover:border-gold">
                    <span className="block font-display text-[2rem] leading-tight transition-colors group-hover:text-gold">{p.label}</span>
                    <span className="mt-3 block max-w-[34ch] text-sm leading-relaxed text-warm/60">{excerpt(p, 110)}</span>
                    {img && (
                      <span className="mt-6 block overflow-hidden rounded-[2px] border border-warm/15">
                        <Image src={img.src} alt={img.alt} width={img.width} height={img.height} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[16/9] w-full object-cover opacity-65 [filter:saturate(0.65)_contrast(0.95)] transition-[opacity,scale] duration-700 ease-[var(--ease-out-soft)] group-hover:scale-[1.04] group-hover:opacity-95" />
                      </span>
                    )}
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* The services and remedies are named after the trouble people arrive with, so the index is
          set as a directory of concerns rather than another card grid. */}
      <section className="container-x py-24" aria-labelledby="concerns">
        <Reveal className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-9">
          <h2 id="concerns" className="display text-[2.6rem] sm:text-5xl">Start with your concern</h2>
          <Link href="/remedies" className="btn-ghost group">All remedies<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link>
        </Reveal>
        <ConcernIndex items={orderConcerns([...remedies, ...services.filter((p) => /solution|advice/i.test(p.label))])} />
      </section>

      {/* Prediction */}
      <section className="container-x pb-24" aria-labelledby="prediction">
        <Reveal className="flex flex-wrap items-end justify-between gap-6 border-t border-line pt-9">
          <h2 id="prediction" className="display text-[2.6rem] sm:text-5xl">Prediction</h2>
          <Link href="/predictions" className="btn-ghost group">All prediction pages<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link>
        </Reveal>
        <Stagger as="ul" className="mt-9 grid grid-cols-1 gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {ongoing.map((p) => (
            <StaggerItem as="li" key={p.route}>
              <Link href={p.route} className="group flex items-baseline justify-between gap-4 border-b border-line py-3.5 transition-colors hover:border-gold">
                <span className="font-display text-[1.25rem] leading-snug text-brown transition-colors group-hover:text-terracotta">{p.label}</span>
                <ArrowRight aria-hidden className="size-4 shrink-0 -translate-x-1 text-terracotta opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Testimonials */}
      <section className="py-20" aria-labelledby="feedback">
        <Reveal className="container-x mb-10 border-t border-line pt-9">
          <h2 id="feedback" className="display text-[2.6rem] sm:text-5xl">Customer feedback</h2>
        </Reveal>
        <div className="container-x">
          <TestimonialCarousel items={testimonials} />
        </div>
        <div className="container-x mt-8">
          <Link href="/reviews" className="btn-ghost group">Read all feedback<ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden /></Link>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="container-x pb-8" aria-labelledby="cta">
        <Reveal className="relative overflow-hidden rounded-[32px] bg-terracotta px-7 py-14 text-warm sm:px-14">
          <Ornament className="pointer-events-none absolute -right-20 -top-20 size-[360px] text-warm/15" />
          <div className="relative max-w-2xl">
            <h2 id="cta" className="font-display text-[2.6rem] font-semibold leading-tight sm:text-5xl">Book your appointment</h2>
            <p className="mt-3 max-w-md text-warm/80">Astro Raj takes consultations on the phone, on WhatsApp and by e-mail.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`tel:${SITE.primaryTel}`} className="btn bg-warm text-terracotta-dark hover:bg-ivory"><Phone className="size-4" aria-hidden /> {SITE.primaryDisplay}</a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn border border-warm/40 text-warm hover:bg-warm/10"><MessageCircle className="size-4" aria-hidden /> WhatsApp</a>
              <a href={`mailto:${SITE.email}`} className="btn border border-warm/40 text-warm hover:bg-warm/10"><Mail className="size-4" aria-hidden /> {SITE.email}</a>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}

// Presentation order only: the concerns people most often open with first. Nothing is added or dropped.
const CONCERN_ORDER = [
  "relationship-solutions", "marriage-problem-solutions", "divorce-problem-solution", "health-problem-solutions",
  "stress-problem-solutions", "mental-relaxation-problem-solutions", "improper-sleep-solutions", "back-pain-problem-solutions",
  "blood-pressure-problem-solutions", "pregnancy-problem-remedies", "psychology-problem-solutions",
  "constipation-problem-solutions", "personal-advice", "sex-problem-solutions",
];
const orderConcerns = (items: SourcePage[]) =>
  [...items].sort((a, b) => {
    const ia = CONCERN_ORDER.indexOf(a.slug);
    const ib = CONCERN_ORDER.indexOf(b.slug);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

/**
 * Directory of concerns. The source names most of these pages "<trouble> Solutions", so the
 * trouble is set large and the repeated words are dropped to the line underneath, making the
 * list scannable by what the reader actually came for.
 */
function ConcernIndex({ items }: { items: SourcePage[] }) {
  const split = (label: string) => {
    const m = label.match(/^(.*?)\s+(Problem Solutions|Problem Remedies|Problem Solution|Solutions|Solution|Remedies|Advice)$/i);
    return m ? { head: m[1], tail: m[2] } : { head: label, tail: "" };
  };
  return (
    <Stagger as="ul" className="mt-9 grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => {
        const { head, tail } = split(p.label);
        return (
          <StaggerItem as="li" key={p.route}>
            <Link href={p.route} className="group block border-b border-line py-4 transition-colors hover:border-gold">
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-display text-[1.45rem] leading-tight text-brown transition-colors group-hover:text-terracotta">{head}</span>
                <ArrowRight aria-hidden className="size-4 shrink-0 -translate-x-1 text-terracotta opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              </span>
              {tail && <span className="mt-1 block text-[0.78rem] text-muted">{tail}</span>}
            </Link>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
