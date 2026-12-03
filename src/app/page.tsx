import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { CardGrid } from "@/components/content/SectionRoutes";
import { TestimonialCarousel } from "@/components/content/Testimonials";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Motion";
import { Ornament } from "@/components/decor/Ornament";
import { firstImage, pageByRoute, pagesIn, testimonials, type Block } from "@/lib/content";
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
      <Hero words={heroWords} intro={heroIntro} eyebrow="Online Astrology Services" />

      {/* Teasers */}
      <section className="container-x py-20" aria-labelledby="teasers">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Astro Raj</p>
          <h2 id="teasers" className="display mt-3 text-4xl leading-tight sm:text-5xl">
            Online Astrology Services
          </h2>
        </Reveal>
        <Stagger as="ul" className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {teasers.map((t, i) => (
            <StaggerItem as="li" key={t.title}>
              <Link href={t.href} className="card group relative flex h-full flex-col overflow-hidden p-7 transition-[transform,box-shadow,border-color] duration-500 hover:-translate-y-1 hover:border-gold/40 hover:shadow-lift">
                <span className="font-display text-sm text-gold">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-3 text-[1.6rem] capitalize leading-snug transition-colors group-hover:text-terracotta">{t.title.toLowerCase()}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{t.text}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-terracotta">
                  Check out more <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Founder */}
      <section className="relative overflow-hidden bg-sand py-24" aria-labelledby="founder">
        <Ornament className="pointer-events-none absolute -left-40 top-1/2 size-[520px] -translate-y-1/2 text-gold/20" />
        <div className="container-x relative grid grid-cols-1 items-center gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="relative mx-auto w-full max-w-md">
            <div className="group overflow-hidden rounded-[28px] border border-gold/30 shadow-lift">
              <Image src="/media/about-us-7894e9.png" alt="astrologer in jaipur" width={475} height={772} sizes="(min-width: 1024px) 420px, 90vw" className="h-auto w-full transition-transform duration-[1.4s] ease-[var(--ease-out-soft)] group-hover:scale-[1.04]" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">Founder of Astro Raj Group</p>
            <h2 id="founder" className="display mt-3 text-4xl leading-tight sm:text-5xl">{SITE.founder}</h2>
            <p className="mt-6 text-[1.05rem] leading-[1.85] text-brown/85">{founderPara}</p>
            <Link href="/about" className="btn-ghost mt-8">
              About Astro-Raj <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Services */}
      <section className="container-x py-24" aria-labelledby="services">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Services</p>
            <h2 id="services" className="display mt-3 text-4xl sm:text-5xl">Our Services</h2>
          </div>
          <Link href="/services" className="btn-ghost">
            View all services <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Reveal>
        <div className="mt-12">
          <CardGrid pages={services.slice(0, 6)} />
        </div>
      </section>

      {/* Free services */}
      <section className="bg-brown py-24 text-warm" aria-labelledby="free">
        <div className="container-x">
          <Reveal>
            <p className="eyebrow !text-gold">Free Services</p>
            <h2 id="free" className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Our Free Astrology Services</h2>
          </Reveal>
          <Stagger as="ul" className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
            {free.map((p) => {
              const img = firstImage(p);
              return (
                <StaggerItem as="li" key={p.route}>
                  <Link href={p.route} className="group block overflow-hidden rounded-2xl border border-warm/10 bg-warm/[0.04] transition-colors hover:border-gold/50">
                    <div className="relative aspect-[16/9] overflow-hidden">
                      {img && <Image src={img.src} alt={img.alt} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover opacity-90 transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]" />}
                    </div>
                    <div className="flex items-center justify-between p-6">
                      <span className="font-display text-2xl">{p.label}</span>
                      <ArrowRight className="size-5 text-gold transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                    </div>
                  </Link>
                </StaggerItem>
              );
            })}
          </Stagger>
        </div>
      </section>

      {/* Predictions & remedies */}
      <section className="container-x grid grid-cols-1 gap-6 py-24 lg:grid-cols-2" aria-label="Predictions and remedies">
        <LinkPanel title="Prediction" href="/predictions" groups={[{ title: "Prediction services", links: ongoing }]} />
        <LinkPanel title="Remedies" href="/remedies" groups={[{ title: "", links: remedies }]} />
      </section>

      {/* Testimonials */}
      <section className="py-20" aria-labelledby="feedback">
        <Reveal className="container-x mb-10">
          <p className="eyebrow">Reviews</p>
          <h2 id="feedback" className="display mt-3 text-4xl sm:text-5xl">Customer Feedback</h2>
        </Reveal>
        <div className="container-x">
          <TestimonialCarousel items={testimonials} />
        </div>
        <div className="container-x mt-8">
          <Link href="/reviews" className="text-sm font-semibold text-terracotta hover:underline">View all reviews →</Link>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="container-x pb-8" aria-labelledby="cta">
        <Reveal className="relative overflow-hidden rounded-[32px] bg-terracotta px-7 py-14 text-warm sm:px-14">
          <Ornament className="pointer-events-none absolute -right-20 -top-20 size-[360px] text-warm/15" />
          <div className="relative max-w-2xl">
            <h2 id="cta" className="font-display text-4xl font-semibold leading-tight sm:text-5xl">Book your Appointment Now</h2>
            <p className="mt-3 text-warm/80">For any other queries, call or WhatsApp us.</p>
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

function LinkPanel({ title, href, groups }: { title: string; href: string; groups: { title: string; links: { label: string; route: string }[] }[] }) {
  return (
    <Reveal className="card p-7 sm:p-9">
      <div className="flex items-center justify-between gap-4">
        <h2 className="display text-3xl">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-terracotta hover:underline">View all →</Link>
      </div>
      {groups.map((g) => (
        <div key={g.title || title} className="mt-6">
          {g.title && <p className="eyebrow mb-3">{g.title}</p>}
          <ul className="flex flex-wrap gap-2">
            {g.links.map((l) => (
              <li key={l.route}>
                <Link href={l.route} className="inline-block rounded-full border border-brown/10 bg-ivory px-3.5 py-1.5 text-sm text-brown transition-colors hover:border-terracotta/50 hover:text-terracotta">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Reveal>
  );
}
