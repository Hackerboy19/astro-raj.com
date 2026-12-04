import { Mail, MapPin, MessageCircle, Phone, Printer } from "lucide-react";
import { PageHero } from "@/components/content/PageHero";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { enquirableServices } from "@/lib/forms/services";
import { Reveal } from "@/components/motion/Motion";
import { pageByRoute } from "@/lib/content";
import { pageMetadata, JsonLd, breadcrumbSchema } from "@/lib/seo";
import { SITE, whatsappLink } from "@/lib/site";

const page = pageByRoute("/contact")!;
export const metadata = pageMetadata(page);

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Contact Us", path: "/contact" },
];

export default function ContactPage() {
  const { india, usa } = SITE;
  return (
    <>
      <PageHero title="Contact Us" crumbs={crumbs} />
      <div className="container-x py-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Reveal className="card p-7 sm:p-9">
            <p className="text-sm font-semibold text-terracotta">{india.label}</p>
            <h2 className="display mt-2 text-[2rem]">{SITE.name}</h2>
            <dl className="mt-6 space-y-4 text-[0.95rem]">
              <Row icon={<MapPin className="size-4" />} label="Contact Person">{india.contactPerson}</Row>
              <Row icon={<MapPin className="size-4" />} label="Address">
                {india.street}, {india.city} - {india.postalCode}
              </Row>
              {india.phones.map((p) => (
                <Row key={p.tel} icon={<Phone className="size-4" />} label={p.label}>
                  <a href={`tel:${p.tel}`} className="hover:text-terracotta">{p.display}</a>
                </Row>
              ))}
              <Row icon={<Mail className="size-4" />} label="Email">
                <a href={`mailto:${SITE.email}`} className="break-all hover:text-terracotta">{SITE.email}</a>
              </Row>
            </dl>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`tel:${SITE.primaryTel}`} className="btn-primary"><Phone className="size-4" aria-hidden /> Call now</a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-ghost"><MessageCircle className="size-4" aria-hidden /> WhatsApp</a>
            </div>
          </Reveal>

          <Reveal delay={0.1} className="card p-7 sm:p-9">
            <p className="text-sm font-semibold text-terracotta">{usa.label}</p>
            <h2 className="display mt-2 text-[2rem]">{SITE.name}</h2>
            <dl className="mt-6 space-y-4 text-[0.95rem]">
              <Row icon={<MapPin className="size-4" />} label="Contact Person">{usa.contactPerson}</Row>
              <Row icon={<MapPin className="size-4" />} label="Address">
                {usa.street}, {usa.city} {usa.region} {usa.postalCode} USA
              </Row>
              {usa.phones.map((p) => (
                <Row key={p.tel} icon={<Phone className="size-4" />} label={p.label}>
                  <a href={`tel:${p.tel}`} className="hover:text-terracotta">{p.display}</a>
                </Row>
              ))}
              <Row icon={<Printer className="size-4" />} label="Fax">{usa.fax}</Row>
              <Row icon={<Mail className="size-4" />} label="Email">
                <a href={`mailto:${SITE.email}`} className="break-all hover:text-terracotta">{SITE.email}</a>
              </Row>
            </dl>
          </Reveal>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="card overflow-hidden">
            <iframe
              title="Astro Raj, Jaipur — map"
              src={`https://www.google.com/maps?q=${india.geo.lat},${india.geo.lng}&z=16&output=embed`}
              className="h-[360px] w-full border-0 grayscale-[35%] sepia-[15%]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </Reveal>
          <Reveal delay={0.1} className="card flex flex-col justify-center p-7 sm:p-9">
            <h2 id="callback" className="display text-2xl">Submit Your Phone No. and We will Call You</h2>
            <div className="mt-5">
              <EnquiryForm kind="callback" compact idPrefix="cb" serviceOptions={enquirableServices()} concernLabel="What would you like guidance on?" concernRequired={false} withMessage={false} submitLabel="Request a call back" formName="contact_callback" />
            </div>
          </Reveal>
        </div>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 grid grid-cols-1 size-8 shrink-0 place-items-center rounded-full bg-sand text-terracotta" aria-hidden>{icon}</span>
      <div>
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-brown">{children}</dd>
      </div>
    </div>
  );
}
