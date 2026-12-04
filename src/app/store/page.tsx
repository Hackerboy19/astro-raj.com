import { Gem, Mail, MessageCircle, Phone, ShoppingBag, Sparkles, Flower2 } from "lucide-react";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";
import { SHOP_CATEGORIES } from "@/lib/forms/options";
import { PageHero } from "@/components/content/PageHero";
import { Stagger, StaggerItem, Reveal } from "@/components/motion/Motion";
import { pageByRoute } from "@/lib/content";
import { pageMetadata, JsonLd, breadcrumbSchema } from "@/lib/seo";
import { SITE, whatsappLink } from "@/lib/site";

const page = pageByRoute("/store")!;
export const metadata = pageMetadata(page);
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Shop", path: "/store" },
];

// Category names as shown on index-store.php. The live store lists no products or prices,
// so no products, prices, cart or checkout are shown until the client supplies a real catalogue.
const ICONS = [Flower2, ShoppingBag, Gem, Sparkles, Flower2];
const CATEGORIES = SHOP_CATEGORIES.map((name, i) => ({ name, icon: ICONS[i] }));
const orderText = (category?: string) => `Hello Astro Raj, I would like to enquire about ${category ? `"${category}"` : "a product"} from your store.`;

export default function StorePage() {
  return (
    <>
      <PageHero title="Astro-Raj Shopping" crumbs={crumbs} />
      <div className="container-x py-14">
        <Stagger as="ul" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map(({ name, icon: Icon }) => (
            <StaggerItem as="li" key={name} className="card flex flex-col items-start gap-4 p-6">
              <span className="grid grid-cols-1 size-11 place-items-center rounded-full bg-sand text-terracotta" aria-hidden>
                <Icon className="size-5" />
              </span>
              <p className="display text-xl capitalize leading-snug">{name}</p>
              <span className="mt-auto text-xs text-muted">No products listed yet</span>
              <a href={whatsappLink(orderText(name))} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold text-olive hover:underline">
                <MessageCircle className="size-4" aria-hidden /> Enquire on WhatsApp
              </a>
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-12 rounded-2xl border border-dashed border-brown/20 bg-warm p-8 text-center sm:p-12">
          <ShoppingBag className="mx-auto size-8 text-gold" aria-hidden />
          <h2 className="display mt-4 text-3xl">The online catalogue is being prepared</h2>
          <p className="mx-auto mt-2 max-w-lg text-muted">To order, please contact us directly.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${SITE.storeEmail}?subject=${encodeURIComponent("Order enquiry")}`} className="btn-primary"><Mail className="size-4" aria-hidden /> {SITE.storeEmail}</a>
            <a href={whatsappLink(orderText())} target="_blank" rel="noopener noreferrer" className="btn-ghost"><MessageCircle className="size-4" aria-hidden /> WhatsApp order enquiry</a>
            <a href={`tel:${SITE.primaryTel}`} className="btn-ghost"><Phone className="size-4" aria-hidden /> {SITE.primaryDisplay}</a>
          </div>
        </Reveal>

        <Reveal className="mx-auto mt-12 max-w-2xl" data-track-location="shop">
          <div className="card p-6 sm:p-9">
            <h2 id="shop-enquiry" className="display text-3xl">Product enquiry</h2>
            <p className="mt-2 text-sm text-muted">Tell us what you are looking for. Astro Raj will reply about availability and price — sending this does not place an order.</p>
            <div className="mt-6">
              <EnquiryForm kind="shop" idPrefix="shop" serviceOptions={SHOP_CATEGORIES} serviceLabel="Category" email="optional" concernLabel="Product you are looking for" withMessage={false} submitLabel="Send product enquiry" formName="shop" />
            </div>
          </div>
        </Reveal>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
