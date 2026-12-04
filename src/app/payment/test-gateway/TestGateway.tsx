"use client";

import { useSearchParams, useRouter } from "next/navigation";

export function TestGateway() {
  const p = useSearchParams();
  const router = useRouter();
  const status = `/payment/status?order=${p.get("order")}&t=${p.get("t")}`;
  const send = async (outcome: "paid" | "failed") => {
    await fetch("/api/payments/test-complete", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref: p.get("ref"), outcome }) });
    router.push(status);
  };
  return (
    <div className="mt-6 flex flex-wrap gap-3">
      <button type="button" className="btn-primary" onClick={() => send("paid")}>Approve payment</button>
      <button type="button" className="btn-ghost" onClick={() => send("failed")}>Decline payment</button>
      {/* Returning without a webhook must NOT show the order as paid. */}
      <button type="button" className="btn-ghost" onClick={() => router.push(status)}>Return without paying</button>
    </div>
  );
}
