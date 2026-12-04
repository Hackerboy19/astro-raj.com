import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/content/PageHero";
import { PaymentStatus } from "@/components/checkout/PaymentStatus";

export const metadata: Metadata = { title: "Payment status", robots: { index: false, follow: false } };

export default function PaymentStatusPage() {
  return (
    <>
      <PageHero title="Payment status" crumbs={[{ name: "Home", path: "/" }, { name: "Payment", path: "/payment" }, { name: "Status", path: "/payment/status" }]} />
      <div className="container-x py-14">
        <Suspense>
          <PaymentStatus />
        </Suspense>
      </div>
    </>
  );
}
