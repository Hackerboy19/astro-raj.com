"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { CheckCircle2, Clock3, Loader2, XCircle } from "lucide-react";
import { SITE } from "@/lib/site";
import { track } from "@/lib/analytics/client";

type Status = { status: "created" | "pending" | "paid" | "failed" | "cancelled"; purpose: string; amountMinor: number; currency: string; paymentRef?: string; orderId: string };

const money = (s: Status) => new Intl.NumberFormat("en-IN", { style: "currency", currency: s.currency }).format(s.amountMinor / 100);

/**
 * Shows what the server knows about the order. A return from the gateway does not count as payment:
 * "Payment confirmed" appears only when the server has verified the provider's signature.
 */
export function PaymentStatus() {
  const params = useSearchParams();
  const order = params.get("order") || "";
  const token = params.get("t") || "";
  const [data, setData] = useState<Status | null>(null);
  const [missing, setMissing] = useState(false);
  const [tries, setTries] = useState(0);
  const reported = useRef(false);

  useEffect(() => {
    if (!order || !token) {
      setMissing(true);
      return;
    }
    let stop = false;
    let n = 0;
    const tick = async () => {
      n += 1;
      setTries(n);
      const res = await fetch(`/api/orders/${encodeURIComponent(order)}?t=${encodeURIComponent(token)}`, { cache: "no-store" }).catch(() => null);
      if (!res || !res.ok) {
        if (res?.status === 404) setMissing(true);
      } else {
        const s = (await res.json()) as Status;
        setData(s);
        if (s.status === "paid" || s.status === "failed") return; // final
      }
      if (!stop && n < 40) setTimeout(tick, 3000);
    };
    tick();
    return () => {
      stop = true;
    };
  }, [order, token]);

  useEffect(() => {
    if (data?.status === "paid" && !reported.current) {
      reported.current = true;
      // Revenue is reported only for a server-verified payment, with no personal data.
      track("purchase", { transaction_id: data.orderId, value: data.amountMinor / 100, currency: data.currency, service: data.purpose });
    }
  }, [data]);

  if (missing) {
    return (
      <Card icon={<XCircle className="size-7 text-terracotta" />} title="We couldn't find this payment">
        Please check the link, or call {SITE.primaryDisplay} and we will look it up for you.
      </Card>
    );
  }
  if (!data || data.status === "created" || data.status === "pending") {
    return (
      <Card icon={tries > 20 ? <Clock3 className="size-7 text-gold" /> : <Loader2 className="size-7 animate-spin text-gold" />} title="Waiting for confirmation from the payment provider">
        {data && <p className="mb-2 font-medium text-brown">{data.purpose} · {money(data)}</p>}
        This page updates by itself. Your payment is shown as confirmed only after the payment provider has verified it with us.
        {tries > 20 && <> If you completed the payment and this does not change, please call {SITE.primaryDisplay} with order number <code className="font-mono">{order.slice(0, 8)}</code>.</>}
      </Card>
    );
  }
  if (data.status === "paid") {
    return (
      <Card icon={<CheckCircle2 className="size-7 text-olive" />} title="Payment confirmed" tone="ok">
        <p className="font-medium text-brown">{data.purpose} · {money(data)}</p>
        {data.paymentRef && <p className="mt-1">Payment reference: <code className="font-mono">{data.paymentRef}</code></p>}
        <p className="mt-3">Thank you. Astro Raj will contact you about the next step. Keep this reference for your records.</p>
      </Card>
    );
  }
  return (
    <Card icon={<XCircle className="size-7 text-terracotta" />} title="Payment not completed">
      <p>The payment provider reported that this payment did not go through.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link href="/payment" className="btn-primary">Try again</Link>
        <a href={`tel:${SITE.primaryTel}`} className="btn-ghost">Call {SITE.primaryDisplay}</a>
      </div>
    </Card>
  );
}

function Card({ icon, title, children, tone }: { icon: React.ReactNode; title: string; children: React.ReactNode; tone?: "ok" }) {
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`card mx-auto max-w-xl p-8 text-center ${tone === "ok" ? "border-olive/40" : ""}`} role="status" aria-live="polite" data-payment-status>
      <div className="mx-auto grid size-14 place-items-center rounded-full bg-sand">{icon}</div>
      <h2 className="display mt-5 text-3xl">{title}</h2>
      <div className="mt-3 text-sm leading-relaxed text-muted">{children}</div>
    </motion.div>
  );
}
