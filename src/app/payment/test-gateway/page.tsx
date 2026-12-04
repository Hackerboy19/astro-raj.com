import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { mockAllowed } from "@/lib/payments/adapters/mock";
import { TestGateway } from "./TestGateway";

export const generateMetadata = (): Metadata => ({ title: mockAllowed() ? "Test gateway" : "Page not found", robots: { index: false, follow: false } });
export const dynamic = "force-dynamic";

// TEST-ONLY page for the mock provider. Returns 404 unless running locally with PAYMENT_MOCK_ALLOW=1.
export default function TestGatewayPage() {
  if (!mockAllowed() || process.env.PAYMENT_PROVIDER !== "mock") notFound();
  return (
    <div className="container-x py-16">
      <div className="card mx-auto max-w-lg p-8">
        <p className="text-xs font-semibold uppercase tracking-widest text-terracotta">Test gateway — no real money</p>
        <h1 className="display mt-3 text-3xl">Simulate the payment provider</h1>
        <Suspense>
          <TestGateway />
        </Suspense>
      </div>
    </div>
  );
}
