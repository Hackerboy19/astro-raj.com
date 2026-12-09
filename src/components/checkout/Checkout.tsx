"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, Building2, Check, CreditCard, Info, Loader2, Minus, Phone, Plus } from "lucide-react";
import clsx from "clsx";
import { BANK_ACCOUNTS, PAYTM_DETAILS, PAY_ITEMS, type PayItem } from "@/lib/payments/catalog";
import type { BillingDetails } from "@/lib/payments/types";
import { SITE } from "@/lib/site";
import { track } from "@/lib/analytics/client";

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: () => void) => void };
  }
}

function loadScript(src: string) {
  return new Promise<boolean>((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const el = document.createElement("script");
    el.src = src;
    el.onload = () => resolve(true);
    el.onerror = () => resolve(false);
    document.body.appendChild(el);
  });
}

const STEPS = ["Choose", "Your details", "Review & pay"] as const;
const FIELDS: { key: keyof BillingDetails; label: string; type?: string; auto: string; wide?: boolean }[] = [
  { key: "fullName", label: "Full Name", auto: "name", wide: true },
  { key: "address", label: "Address", auto: "street-address", wide: true },
  { key: "city", label: "City", auto: "address-level2" },
  { key: "zip", label: "Zip/Postal Code", auto: "postal-code" },
  { key: "country", label: "Country", auto: "country-name" },
  { key: "state", label: "State/Province", auto: "address-level1" },
  { key: "mobile", label: "Mobile Number", type: "tel", auto: "tel" },
  { key: "email", label: "Email Address", type: "email", auto: "email" },
];

const inr = (n: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function AnimatedPrice({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => inr(Math.round(v)));
  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
    return c.stop;
  }, [value, mv, reduce]);
  return <motion.span aria-live="polite">{text}</motion.span>;
}

/** `online` is decided on the server: true only when a payment gateway is configured. */
export function Checkout({ online = false }: { online?: boolean }) {
  const params = useSearchParams();
  const initialItem = PAY_ITEMS.find((i) => i.id === params.get("item")) ?? PAY_ITEMS[0];
  const initialQty = Math.max(1, Math.min(initialItem.maxQty ?? 1, Number(params.get("qty")) || 1));
  const ref = params.get("ref");
  const enquiryId = ref && /^AR-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(ref) ? ref : undefined;
  const [step, setStep] = useState(0);
  const [item, setItem] = useState<PayItem>(initialItem);
  const [qty, setQty] = useState(initialQty);
  const [custom, setCustom] = useState("");
  const [billing, setBilling] = useState<BillingDetails>({ fullName: "", address: "", city: "", zip: "", country: "India", state: "", mobile: "", email: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof BillingDetails | "amount", string>>>({});
  const [method, setMethod] = useState<"online" | "bank">(online ? "online" : "bank");
  const [submit, setSubmit] = useState<{ state: "idle" | "loading" | "error"; message?: string }>({ state: "idle" });

  const total = useMemo(() => (item.unitAmountINR !== null ? item.unitAmountINR * qty : Number(custom) || 0), [item, qty, custom]);

  function validateStep(s: number) {
    const e: typeof errors = {};
    if (s === 0 && item.unitAmountINR === null && !(Number(custom) >= 1)) e.amount = "Enter the amount to pay.";
    if (s === 1) {
      for (const f of FIELDS) if (!billing[f.key].trim()) e[f.key] = `${f.label} is required.`;
      if (billing.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(billing.email)) e.email = "Enter a valid email address.";
      if (billing.mobile && !/^[+0-9][0-9\s-]{7,15}$/.test(billing.mobile)) e.mobile = "Enter a valid mobile number.";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  const next = () => validateStep(step) && setStep((s) => Math.min(2, s + 1));

  async function payOnline() {
    if (submit.state === "loading") return;
    setSubmit({ state: "loading" });
    track("begin_checkout", { value: total, currency: "INR", service: item.label });
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ itemId: item.id, qty, amount: Number(custom), billing, enquiryId }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Payment could not be started.");
      if (data.kind === "redirect" && data.url) {
        window.location.assign(data.url);
        return;
      }
      if (data.kind === "client" && data.provider === "razorpay") {
        const ok = await loadScript("https://checkout.razorpay.com/v1/checkout.js");
        if (!ok || !window.Razorpay) throw new Error("The payment window could not be opened.");
        const rzp = new window.Razorpay({
          ...data.payload,
          // The browser only forwards the signature; the server verifies it before anything is marked paid.
          handler: async (resp: Record<string, string>) => {
            await fetch("/api/payments/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) }).catch(() => null);
            window.location.assign(data.statusUrl);
          },
          modal: { ondismiss: () => setSubmit({ state: "idle" }) },
        });
        rzp.on("payment.failed", () => window.location.assign(data.statusUrl));
        rzp.open();
        return;
      }
      throw new Error("Payment could not be started.");
    } catch (err) {
      setSubmit({ state: "error", message: err instanceof Error ? err.message : "Payment could not be started." });
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="card p-6 sm:p-9">
        {/* Progress */}
        <ol className="mb-10 grid grid-cols-3 gap-2" aria-label="Checkout progress">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined}>
              <div className="h-1 overflow-hidden rounded-full bg-sand">
                <motion.div className="h-full bg-terracotta" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
              </div>
              <p className={clsx("mt-2 text-xs font-medium", i <= step ? "text-brown" : "text-muted")}>
                <span className="mr-1 tabular-nums">{i + 1}.</span>
                {label}
              </p>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.3 }}>
            {step === 0 && (
              <fieldset>
                <legend className="display text-2xl">What are you paying for?</legend>
                <div className="mt-6 grid grid-cols-1 gap-3">
                  {PAY_ITEMS.map((it) => {
                    const selected = it.id === item.id;
                    return (
                      <label
                        key={it.id}
                        className={clsx(
                          "relative flex cursor-pointer items-start gap-4 rounded-2xl border p-5 transition-[border-color,background,box-shadow] duration-300",
                          selected ? "border-terracotta/60 bg-sand/60 shadow-soft" : "border-brown/10 hover:border-brown/25",
                        )}
                      >
                        <input type="radio" name="item" value={it.id} checked={selected} onChange={() => { setItem(it); setQty(1); setErrors({}); }} className="peer sr-only" />
                        <span className={clsx("mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-terracotta", selected ? "border-terracotta bg-terracotta text-warm" : "border-brown/30")}>
                          {selected && <Check className="size-3" aria-hidden />}
                        </span>
                        <span className="flex-1">
                          <span className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="font-semibold text-brown">{it.label}</span>
                            <span className="font-display text-xl text-terracotta-dark">{it.unitAmountINR !== null ? `${inr(it.unitAmountINR)}${it.unitLabel ? ` ${it.unitLabel}` : ""}` : "Enter amount"}</span>
                          </span>
                          <span className="mt-1 block text-xs leading-relaxed text-muted">{it.sourceText}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>

                {item.maxQty && (
                  <div className="mt-6 flex items-center gap-4">
                    <span className="text-sm font-medium text-brown">Number of cards</span>
                    <div className="flex items-center rounded-full border border-brown/15 bg-warm">
                      <button type="button" aria-label="Fewer" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid grid-cols-1 size-10 place-items-center text-brown disabled:opacity-40" disabled={qty <= 1}><Minus className="size-4" /></button>
                      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
                      <button type="button" aria-label="More" onClick={() => setQty((q) => Math.min(item.maxQty!, q + 1))} className="grid grid-cols-1 size-10 place-items-center text-brown disabled:opacity-40" disabled={qty >= item.maxQty}><Plus className="size-4" /></button>
                    </div>
                  </div>
                )}

                {item.unitAmountINR === null && (
                  <div className="mt-6 max-w-xs">
                    <label htmlFor="amount" className="text-sm font-medium text-brown">Amount* (INR)</label>
                    <input id="amount" inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/[^0-9]/g, ""))} className={inputCls(!!errors.amount)} aria-invalid={!!errors.amount} aria-describedby={errors.amount ? "amount-err" : undefined} />
                    {errors.amount && <p id="amount-err" className="mt-1 text-xs text-terracotta-dark">{errors.amount}</p>}
                  </div>
                )}
              </fieldset>
            )}

            {step === 1 && (
              <fieldset>
                <legend className="display text-2xl">Fill your billing information</legend>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {FIELDS.map((f) => (
                    <div key={f.key} className={f.wide ? "sm:col-span-2" : undefined}>
                      <label htmlFor={f.key} className="text-sm font-medium text-brown">{f.label}*</label>
                      <input
                        id={f.key}
                        type={f.type || "text"}
                        autoComplete={f.auto}
                        value={billing[f.key]}
                        onChange={(e) => setBilling({ ...billing, [f.key]: e.target.value })}
                        className={inputCls(!!errors[f.key])}
                        aria-invalid={!!errors[f.key]}
                        aria-describedby={errors[f.key] ? `${f.key}-err` : undefined}
                      />
                      {errors[f.key] && <p id={`${f.key}-err`} className="mt-1 text-xs text-terracotta-dark">{errors[f.key]}</p>}
                    </div>
                  ))}
                </div>
              </fieldset>
            )}

            {step === 2 && (
              <div>
                <h2 className="display text-2xl">Review your payment</h2>
                <dl className="mt-5 divide-y divide-line rounded-2xl border border-brown/10 bg-warm text-sm" data-review>
                  {[
                    ["Paying for", `${item.label}${item.maxQty ? ` × ${qty}` : ""}`],
                    ["Amount", inr(total)],
                    ["Name", billing.fullName],
                    ["Mobile", billing.mobile],
                    ["Email", billing.email],
                    ["Address", [billing.address, billing.city, billing.state, billing.zip, billing.country].filter(Boolean).join(", ")],
                    ...(enquiryId ? [["Enquiry ID", enquiryId]] : []),
                  ].map(([k, v]) => (
                    <div key={k} className="grid grid-cols-[120px_1fr] gap-3 px-4 py-2.5">
                      <dt className="text-muted">{k}</dt>
                      <dd className="break-words text-brown">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button type="button" onClick={() => setStep(1)} className="mt-2 text-xs text-terracotta underline underline-offset-2">Edit details</button>
                <h3 className="mt-8 font-display text-xl text-brown">How would you like to pay?</h3>
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {([
                    { id: "online", label: "Online payment", icon: CreditCard, note: online ? "Payment gateway — confirmed by the provider before it shows as paid" : "Not available yet" },
                    { id: "bank", label: "Bank transfer / NEFT / Paytm", icon: Building2, note: "Direct bank transfer" },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={method === m.id}
                      disabled={m.id === "online" && !online}
                      onClick={() => { setMethod(m.id); setSubmit({ state: "idle" }); }}
                      className={clsx("flex items-start gap-3 rounded-2xl border p-5 text-left transition-[border-color,background] duration-300 disabled:cursor-not-allowed disabled:opacity-55", method === m.id ? "border-terracotta/60 bg-sand/60" : "border-brown/10 hover:border-brown/25")}
                    >
                      <m.icon className="mt-0.5 size-5 text-terracotta" aria-hidden />
                      <span>
                        <span className="block font-semibold text-brown">{m.label}</span>
                        <span className="text-xs text-muted">{m.note}</span>
                      </span>
                    </button>
                  ))}
                </div>

                {method === "online" ? (
                  <div className="mt-6">
                    <button type="button" onClick={payOnline} disabled={submit.state === "loading"} className="btn-primary w-full sm:w-auto">
                      {submit.state === "loading" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <CreditCard className="size-4" aria-hidden />}
                      Pay {inr(total)}
                    </button>
                    {submit.state === "error" && (
                      <div role="alert" className="mt-4 flex gap-3 rounded-xl border border-terracotta/30 bg-terracotta/5 p-4 text-sm text-brown">
                        <Info className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden />
                        <p>
                          {submit.message} Please use bank transfer / NEFT, or call our customer care number{" "}
                          <a href={`tel:${SITE.primaryTel}`} className="font-semibold underline">{SITE.primaryDisplay}</a>.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <BankDetails />
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-line pt-6">
          <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} className={clsx("btn-ghost", step === 0 && "invisible")}>
            <ArrowLeft className="size-4" aria-hidden /> Back
          </button>
          {step < 2 && (
            <button type="button" onClick={next} className="btn-primary">
              Continue <ArrowRight className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <aside className="lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:self-start">
        <div className="card overflow-hidden">
          <div className="bg-brown p-6 text-warm">
            <p className="text-sm text-warm/60">Total</p>
            <p className="mt-1 font-display text-5xl"><AnimatedPrice value={total} /></p>
          </div>
          <dl className="space-y-3 p-6 text-sm">
            <div className="flex justify-between gap-4"><dt className="text-muted">Item</dt><dd className="text-right font-medium">{item.label}</dd></div>
            {item.maxQty && <div className="flex justify-between gap-4"><dt className="text-muted">Cards</dt><dd className="font-medium tabular-nums">{qty}</dd></div>}
            {billing.fullName && <div className="flex justify-between gap-4"><dt className="text-muted">Name</dt><dd className="truncate text-right font-medium">{billing.fullName}</dd></div>}
          </dl>
          <p className="border-t border-line p-6 text-xs leading-relaxed text-muted">
            Note: If you have facing any difficulties on making payment call on our customer care number{" "}
            <a href={`tel:${SITE.primaryTel}`} className="font-medium text-terracotta">{SITE.primaryDisplay}</a>
          </p>
        </div>
      </aside>
    </div>
  );
}

function BankDetails() {
  return (
    <div className="mt-6 space-y-4">
      <h3 className="text-sm font-semibold text-brown">Our bank account details</h3>
      {BANK_ACCOUNTS.map((b, i) => (
        <div key={b.bank} className="rounded-2xl border border-brown/10 bg-warm p-5">
          <p className="font-semibold text-brown">Bank Account Details ({i + 1})</p>
          <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="text-muted">Bank Name</dt><dd>{b.bank}</dd>
            <dt className="text-muted">Branch</dt><dd>{b.branch}</dd>
            <dt className="text-muted">Account Name</dt><dd>{b.accountName}</dd>
            <dt className="text-muted">Account No</dt><dd className="font-mono">{b.accountNo || <Pending />}</dd>
            <dt className="text-muted">IFSC Code</dt><dd className="font-mono">{b.ifsc || <Pending />}</dd>
          </dl>
        </div>
      ))}
      <div className="rounded-2xl border border-brown/10 bg-warm p-5">
        <p className="font-semibold text-brown">Paytm Details</p>
        <p className="mt-2 text-sm">{PAYTM_DETAILS || <Pending />}</p>
      </div>
    </div>
  );
}

function Pending() {
  return (
    <span className="inline-flex items-center gap-1.5 font-sans text-muted">
      <Phone className="size-3.5" aria-hidden /> Available on request — call {SITE.primaryDisplay}
    </span>
  );
}

const inputCls = (err: boolean) =>
  clsx(
    "mt-1.5 w-full rounded-xl border bg-warm px-4 py-3 text-sm text-brown outline-none transition-[border-color,box-shadow] duration-200 focus:shadow-[0_0_0_3px_rgb(169_87_50/0.15)]",
    err ? "border-terracotta" : "border-brown/15 focus:border-terracotta/60",
  );
