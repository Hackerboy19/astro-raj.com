import { Gem, Mail, Phone, ShoppingBag, Sparkles, Flower2 } from "lucide-react";
import { PageHero } from "@/components/content/PageHero";
import { Stagger, StaggerItem, Reveal } from "@/components/motion/Motion";
import { pageByRoute } from "@/lib/content";
import { pageMetadata, JsonLd, breadcrumbSchema } from "@/lib/seo";
import { SITE } from "@/lib/site";

const page = pageByRoute("/store")!;
export const metadata = pageMetadata(page);
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/store" },
];

// Category names as shown on index-store.php. The live store lists no products or prices,
// so no products are shown here until the client supplies the catalogue.
const CATEGORIES = [
  { name: "Shop Religious Products Online", icon: Flower2 },
  { name: "Shop Fashion Products Online", icon: ShoppingBag },
  { name: "Fashion Jewellery", icon: Gem },
  { name: "Trending malas", icon: Sparkles },
  { name: "pooja items", icon: Flower2 },
];

export default function StorePage() {
  return (
    <>
      <PageHero title="Astro-Raj Shopping" eyebrow="Religious and Fashion Products" crumbs={crumbs} />
      <div className="container-x py-14">
        <Stagger as="ul" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map(({ name, icon: Icon }) => (
            <StaggerItem as="li" key={name} className="card flex flex-col items-start gap-4 p-6">
              <span className="grid grid-cols-1 size-11 place-items-center rounded-full bg-sand text-terracotta" aria-hidden>
                <Icon className="size-5" />
              </span>
              <p className="display text-xl capitalize leading-snug">{name}</p>
              <span className="mt-auto rounded-full bg-sand px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-muted">No products listed yet</span>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-12 rounded-2xl border border-dashed border-brown/20 bg-warm p-8 text-center sm:p-12">
          <ShoppingBag className="mx-auto size-8 text-gold" aria-hidden />
          <h2 className="display mt-4 text-3xl">The online catalogue is being prepared</h2>
          <p className="mx-auto mt-2 max-w-lg text-muted">To order, please contact us directly.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${SITE.storeEmail}`} className="btn-primary"><Mail className="size-4" aria-hidden /> {SITE.storeEmail}</a>
            <a href={`tel:${SITE.primaryTel}`} className="btn-ghost"><Phone className="size-4" aria-hidden /> {SITE.primaryDisplay}</a>
          </div>
        </Reveal>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
