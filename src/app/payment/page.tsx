import { Suspense } from "react";
import { PageHero } from "@/components/content/PageHero";
import { Checkout } from "@/components/checkout/Checkout";
import { pageByRoute } from "@/lib/content";
import { paymentsReady } from "@/lib/payments";
import { pageMetadata, JsonLd, breadcrumbSchema } from "@/lib/seo";

const page = pageByRoute("/payment")!;
export const metadata = pageMetadata(page);
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Payment", path: "/payment" },
];

export const dynamic = "force-dynamic";

export default function PaymentPage() {
  return (
    <>
      <PageHero
        title="Payment"
        crumbs={crumbs}
        kicker="Secure payment"
        intro={
          paymentsReady()
            ? "Pay for a consultancy session or a tarot reading at the prices stated on astro-raj.com. A payment shows as paid only after the payment provider confirms it to us."
            : "Pay for a consultancy session or a tarot reading at the prices stated on astro-raj.com. Online card payment is not available yet; bank transfer / NEFT details are below."
        }
      />
      <div className="container-x py-14">
        <Suspense>
          <Checkout online={paymentsReady()} />
        </Suspense>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
