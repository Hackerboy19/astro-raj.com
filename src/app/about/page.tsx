import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHero } from "@/components/content/PageHero";
import { Reveal } from "@/components/motion/Motion";
import { SectionLabel } from "@/components/decor/SectionLabel";
import { pageByRoute } from "@/lib/content";
import { JsonLd, breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { SITE, whatsappLink } from "@/lib/site";

const page = pageByRoute("/about")!;
export const metadata = pageMetadata(page);

const paras = page.blocks.filter((b) => b.type === "p").map((b) => ("text" in b ? b.text : ""));
const main = paras.find((t) => t.startsWith("Astro-Raj is an ONLINE"))!;
const groupsIntro = paras.find((t) => t.startsWith("Astro-Raj is serving"))!;

// Other businesses of the Astro-Raj group, as listed on about-us.php. Only each entry's opening
// sentence is shown, so product and health claims from the source are not repeated here.
const first = (t: string) => t.split(/(?<=\.)\s/)[0];
const GROUP = [
  { name: "Ellegent Exports Pvt. Ltd", text: first(paras.find((t) => t.startsWith("Ellegent"))!) },
  { name: "Forever Stars India Awards (FSIA)", text: first(paras.find((t) => t.startsWith("FSIA"))!) },
  { name: "NIFNO", text: first(paras.find((t) => t.startsWith("It is a popular Clothing"))!).replace(/^It is/, "NIFNO is") },
  { name: "Forever Leaves", text: first(paras.find((t) => t.startsWith("Forever Leaves"))!) },
];

const crumbs = [{ name: "Home", path: "/" }, { name: "About", path: "/about" }];

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Astro Raj" crumbs={crumbs} kicker={`${SITE.tagline} · ${SITE.india.city}`} />

      <section className="py-20 sm:py-28" aria-labelledby="founder">
        <div className="container-x grid grid-cols-12 items-start gap-y-14 lg:gap-x-16">
          <Reveal className="relative col-span-12 mx-auto w-full max-w-[420px] lg:col-span-5 lg:max-w-none">
            <span aria-hidden className="absolute inset-0 translate-x-5 translate-y-6 rounded-t-[999px] bg-sand-deep/70" />
            <span className="relative block aspect-[4/5] overflow-hidden rounded-t-[999px] bg-sand">
              <Image src="/media/astrologer-rajesh-agarwal-9c627b.jpg" alt={`${SITE.founder}, known as Astro-Raj`} fill sizes="(min-width: 1024px) 36vw, 90vw" className="object-cover object-[50%_28%]" />
            </span>
            <p className="relative mt-9 font-display text-[1.4rem] text-brown">{SITE.founder}</p>
            <p className="relative text-[0.88rem] text-muted">Founder · renowned as Astro-Raj</p>
          </Reveal>
          <div className="col-span-12 lg:col-span-7">
            <Reveal>
              <SectionLabel n="01">The founder</SectionLabel>
              <h2 id="founder" className="display mt-8 text-[2.3rem] leading-[1.1] sm:text-[3rem]">
                An online astrology consultancy initiated by {SITE.founder}.
              </h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="mt-8 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-muted">In Astro Raj&apos;s own words, from astro-raj.com</p>
              <blockquote className="mt-3 border-l-2 border-gold/60 pl-6 text-[1.06rem] leading-[1.85] text-brown/85">{main}</blockquote>
            </Reveal>
            <Reveal delay={0.12} className="mt-12 grid grid-cols-1 gap-x-10 gap-y-6 border-t border-line pt-8 sm:grid-cols-2">
              {[
                ["Practice", SITE.tagline],
                ["Office", `${SITE.india.street}, ${SITE.india.city} ${SITE.india.postalCode}`],
                ["Phone / WhatsApp", SITE.primaryDisplay],
                ["Email", SITE.email],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[0.78rem] uppercase tracking-[0.16em] text-muted">{k}</p>
                  <p className="mt-1.5 text-brown">{v}</p>
                </div>
              ))}
            </Reveal>
            <Reveal delay={0.16} className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link href="/request-consultation" className="btn-primary group">
                Request a Consultation
                <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link href="/services" className="link-underline text-[0.95rem] font-medium text-brown">See the services</Link>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-warm py-20 sm:py-28" aria-labelledby="group">
        <div className="container-x grid grid-cols-12 gap-y-10 lg:gap-x-16">
          <Reveal className="col-span-12 lg:col-span-5">
            <SectionLabel n="02">Astro-Raj Groups</SectionLabel>
            <h2 id="group" className="display mt-8 text-[2.1rem] leading-[1.12] sm:text-[2.6rem]">Other work of the Astro-Raj group</h2>
            <p className="mt-5 max-w-[42ch] leading-[1.8] text-brown/80">{groupsIntro}</p>
          </Reveal>
          <ol className="col-span-12 border-t border-brown/15 lg:col-span-7">
            {GROUP.map((g, i) => (
              <Reveal key={g.name} delay={i * 0.05} className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-brown/15 py-7">
                <span className="font-display text-[1.05rem] italic text-terracotta" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="font-display text-[1.7rem] leading-tight text-brown">{g.name}</h3>
                  <p className="mt-2 text-[0.96rem] leading-relaxed text-muted">{g.text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20" aria-labelledby="reach">
        <div className="container-x flex flex-col gap-8 border-y border-line py-10 lg:flex-row lg:items-center lg:justify-between">
          <h2 id="reach" className="display text-[2rem] leading-tight">Talk to Astro Raj</h2>
          <ul className="flex flex-wrap gap-x-8 gap-y-4 text-[0.98rem] text-brown">
            <li><a href={`tel:${SITE.primaryTel}`} className="link-underline inline-flex items-center gap-2"><Phone className="size-4 text-terracotta" aria-hidden />{SITE.primaryDisplay}</a></li>
            <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex items-center gap-2"><MessageCircle className="size-4 text-olive" aria-hidden />WhatsApp</a></li>
            <li><a href={`mailto:${SITE.email}`} className="link-underline inline-flex items-center gap-2"><Mail className="size-4 text-terracotta" aria-hidden />{SITE.email}</a></li>
            <li className="inline-flex items-center gap-2 text-muted"><MapPin className="size-4 text-terracotta" aria-hidden />{SITE.india.city}</li>
          </ul>
        </div>
      </section>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
