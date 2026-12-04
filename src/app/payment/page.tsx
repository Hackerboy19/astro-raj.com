import { Suspense } from "react";
import { PageHero } from "@/components/content/PageHero";
import { Checkout } from "@/components/checkout/Checkout";
import { pageByRoute } from "@/lib/content";
import { pageMetadata, JsonLd, breadcrumbSchema } from "@/lib/seo";

const page = pageByRoute("/payment")!;
export const metadata = pageMetadata(page);
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Payment", path: "/payment" },
];

export default function PaymentPage() {
  return (
    <>
      <PageHero title="Payment" crumbs={crumbs} intro="We accept NEFT, direct bank transfer, payment gateway and Paytm." />
      <div className="container-x py-14">
        <Suspense>
          <Checkout />
        </Suspense>
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
