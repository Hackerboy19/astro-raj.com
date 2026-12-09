"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Loader2, Phone, Send } from "lucide-react";
import clsx from "clsx";
import { SITE, whatsappLink } from "@/lib/site";
import { CONSENT_TEXT, PRASHNA_CATEGORIES, TAROT_MAX_CARDS } from "@/lib/forms/options";
import { leadSource, track, type AnalyticsEvent } from "@/lib/analytics/client";
import type { LeadKind } from "@/lib/leads/types";

type Props = {
  kind?: LeadKind;
  /** Fixed service: pre-selected and shown, not typed by the visitor. */
  service?: string;
  /** Lets the visitor pick the service (callback form, shop categories). */
  serviceOptions?: readonly string[];
  serviceLabel?: string;
  /** Preferred date and time are only asked for on the consultation request. */
  withSchedule?: boolean;
  email?: "required" | "optional" | false;
  /** Extra questions that a specific free service on astro-raj.com asks for. */
  extra?: "prashna" | "tarot";
  concernLabel?: string;
  concernRequired?: boolean;
  withMessage?: boolean;
  submitLabel?: string;
  compact?: boolean;
  /** Analytics label for the form; never contains personal data. */
  formName?: string;
  /** Prefix for field ids, so two forms can share a page. */
  idPrefix?: string;
  /** A few optional topics as selectable chips, instead of a long dropdown. */
  serviceChips?: readonly string[];
  /** Optional preferred time to call (a preference, not a booking). */
  callTime?: boolean;
};

export const CALL_TIMES = ["Any time", "Morning", "Afternoon", "Evening"] as const;

type Fields = {
  name: string; phone: string; email: string; service: string; concern: string; category: string; cards: string; callTime: string;
  preferredDate: string; preferredTime: string; message: string; consent: boolean; website: string;
};
const EMPTY: Fields = { name: "", phone: "", email: "", service: "", concern: "", category: "", cards: "1", callTime: "", preferredDate: "", preferredTime: "", message: "", consent: false, website: "" };
type Errors = Partial<Record<keyof Fields | "cards" | "category", string>>;

const SUCCESS_EVENT: Record<LeadKind, AnalyticsEvent> = {
  consultation: "form_submit",
  service: "form_submit",
  callback: "callback_request",
  free_service: "free_service_complete",
  shop: "shop_enquiry",
};

export function EnquiryForm({
  kind,
  service,
  serviceOptions,
  serviceLabel = "Service of interest",
  withSchedule = false,
  email = false,
  extra,
  concernLabel,
  concernRequired = true,
  withMessage = true,
  submitLabel = "Request a Consultation",
  compact = false,
  formName,
  idPrefix = "eq",
  serviceChips,
  callTime = false,
}: Props) {
  const resolvedKind: LeadKind = kind ?? (service ? "service" : "consultation");
  const form = formName ?? resolvedKind;
  const serviceRequired = resolvedKind === "shop";
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [result, setResult] = useState<{ id?: string; message: string; cards?: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const started = useRef<number>(0);
  const uid = useRef(`f${Math.random().toString(36).slice(2, 7)}`).current;

  const touch = () => {
    if (started.current) return;
    started.current = Date.now();
    track(resolvedKind === "free_service" ? "free_service_start" : "form_start", { form, service: service ?? undefined });
  };
  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    touch();
    const v = e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setF((prev) => ({ ...prev, [k]: v }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return; // no double submission
    const next: Errors = {};
    if (f.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[+0-9][0-9\s-]{7,15}$/.test(f.phone.trim())) next.phone = "Please enter a valid mobile number.";
    if (email === "required" && !f.email.trim()) next.email = "Please enter your email address.";
    if (f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) next.email = "Please enter a valid email address.";
    if (serviceOptions && serviceRequired && !f.service) next.service = "Please choose an option.";
    if (concernRequired && f.concern.trim().length < 3) next.concern = resolvedKind === "consultation" ? "Please tell us your main concern." : "Please add a few words about your enquiry.";
    if (extra === "prashna" && !f.category) next.category = "Please choose what your question is related to.";
    if (!f.consent) next.consent = "Please confirm that we may contact you about this request.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setState("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          kind: resolvedKind,
          service: service ?? (f.service || null),
          name: f.name,
          phone: f.phone,
          email: f.email,
          concern: f.concern,
          details: extra === "prashna" ? { category: f.category } : extra === "tarot" ? { cards: f.cards } : callTime && f.callTime ? { callTime: f.callTime } : undefined,
          preferredDate: f.preferredDate,
          preferredTime: f.preferredTime,
          message: f.message,
          consent: f.consent,
          website: f.website,
          startedAt: started.current,
          source: leadSource(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { enquiryId?: string; message?: string; errors?: Errors };
      if (!res.ok || !data.enquiryId) {
        if (data.errors) setErrors(data.errors);
        setState("error");
        setResult({ message: data.message || "We couldn't send your request." });
        return;
      }
      // Counted only after the server confirms the enquiry was saved. No personal data is sent.
      track(SUCCESS_EVENT[resolvedKind], { form, service: service ?? (f.service || undefined) });
      setState("done");
      setResult({ id: data.enquiryId, message: data.message || "Request received.", cards: extra === "tarot" ? Number(f.cards) : undefined });
      setF(EMPTY);
      started.current = 0;
    } catch {
      setState("error");
      setResult({ message: "We couldn't send your request. Please call or WhatsApp us." });
    }
  }

  if (state === "done") {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-olive/30 bg-olive/[0.07] p-6" role="status">
        <p className="flex items-center gap-2 font-display text-[1.5rem] text-brown">
          <Check className="size-5 text-olive" aria-hidden /> Request received
        </p>
        <p className="mt-2 text-sm leading-relaxed text-brown/85">{result?.message}</p>
        {result?.id && (
          <div className="mt-4">
            <p className="text-xs text-muted">Your enquiry number</p>
            <div className="mt-1 flex items-center gap-2">
              <code data-enquiry-id className="rounded-md bg-warm px-3 py-2 font-mono text-[1.05rem] tracking-wider text-brown">{result.id}</code>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(result.id!).then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-brown/15 px-3 py-2 text-xs text-brown transition-colors hover:border-terracotta hover:text-terracotta"
              >
                {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Keep this number for reference.{" "}
              {resolvedKind === "free_service" || resolvedKind === "shop" ? "" : "A time is confirmed only once Astro Raj has spoken to you."}
            </p>
          </div>
        )}
        {result?.cards && result.id && (
          <p className="mt-4 text-sm leading-relaxed text-brown/85">
            astro-raj.com lists tarot card reading at INR 500 per card. If Astro Raj asks you to pay in advance, you can{" "}
            <Link href={`/payment?item=tarot&qty=${result.cards}&ref=${result.id}`} className="font-semibold text-terracotta underline underline-offset-2">
              pay for {result.cards} card{result.cards > 1 ? "s" : ""} here
            </Link>
            .
          </p>
        )}
        {resolvedKind === "free_service" && (
          <p className="mt-4 text-sm text-brown/85">
            Need more than a short answer?{" "}
            <Link href="/request-consultation" className="font-semibold text-terracotta underline underline-offset-2">Request an on-call consultation</Link>.
          </p>
        )}
        <button type="button" onClick={() => { setState("idle"); setResult(null); }} className="btn-ghost mt-6 !py-2 text-sm">
          Send another request
        </button>
      </motion.div>
    );
  }

  const wide = clsx(!compact && "sm:col-span-2");
  return (
    <form onSubmit={onSubmit} noValidate className="w-full" data-form={form}>
      {service && (
        <div className="mb-5 rounded-lg border border-line bg-sand/60 px-4 py-3">
          <p className="text-xs text-muted">Enquiry about</p>
          <p className="font-display text-[1.2rem] leading-tight text-brown">{service}</p>
        </div>
      )}

      {/* Honeypot: hidden from people and assistive tech; bots that fill it are rejected. */}
      <div aria-hidden className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input id={`${uid}-website`} tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} />
      </div>

      <div className={clsx("grid grid-cols-1 gap-4", !compact && "sm:grid-cols-2")}>
        <Field id={`${idPrefix}-name`} label="Full Name" required value={f.name} onChange={set("name")} error={errors.name} autoComplete="name" />
        <Field id={`${idPrefix}-phone`} label="Mobile Number" required type="tel" value={f.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" />
        {email && (
          <Field id={`${idPrefix}-email`} label="Email Address" required={email === "required"} hint={email === "optional" ? "Optional" : undefined} type="email" value={f.email} onChange={set("email")} error={errors.email} autoComplete="email" className={wide} />
        )}
        {serviceOptions && (
          <Select
            id={`${idPrefix}-service`}
            label={serviceLabel}
            required={serviceRequired}
            hint={serviceRequired ? undefined : "Optional"}
            value={f.service}
            onChange={set("service")}
            error={errors.service}
            options={serviceOptions}
            className={wide}
          />
        )}
        {serviceChips && (
          <fieldset className={wide}>
            <legend className="text-sm font-medium text-brown">
              Topic <span className="ml-1 font-normal text-muted">(Optional)</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {serviceChips.map((c) => {
                const on = f.service === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={on}
                    onClick={() => { touch(); setF((p) => ({ ...p, service: on ? "" : c })); }}
                    className={clsx(
                      "rounded-full border px-4 py-2 text-[0.85rem] transition-[background-color,border-color,color,box-shadow] duration-300",
                      on ? "border-terracotta bg-terracotta text-warm shadow-soft" : "border-brown/15 bg-warm text-brown hover:border-terracotta/50",
                    )}
                  >
                    {on && <Check className="-ml-1 mr-1 inline size-3.5" aria-hidden />}
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}
        {callTime && (
          <Select id={`${idPrefix}-calltime`} label="Preferred time to call" hint="Optional" value={f.callTime} onChange={set("callTime")} options={CALL_TIMES} className={wide} />
        )}
        {extra === "prashna" && (
          <Select id={`${idPrefix}-category`} label="Question related to ?" required value={f.category} onChange={set("category")} error={errors.category} options={PRASHNA_CATEGORIES} className={wide} />
        )}
        {extra === "tarot" && (
          <Select
            id={`${idPrefix}-cards`}
            label="Number of cards"
            required
            value={f.cards}
            onChange={set("cards")}
            error={errors.cards}
            options={Array.from({ length: TAROT_MAX_CARDS }, (_, i) => String(i + 1))}
            className={wide}
          />
        )}
        {(concernRequired || concernLabel) && (
          <Field
            id={`${idPrefix}-concern`}
            label={concernLabel ?? (resolvedKind === "consultation" ? "Main Concern / Consultation Topic" : "Your enquiry")}
            required={concernRequired}
            hint={concernRequired ? undefined : "Optional"}
            textarea
            rows={3}
            value={f.concern}
            onChange={set("concern")}
            error={errors.concern}
            className={wide}
          />
        )}
        {withSchedule && (
          <>
            <Field id={`${idPrefix}-date`} label="Preferred Date" type="date" value={f.preferredDate} onChange={set("preferredDate")} error={errors.preferredDate} hint="Optional" />
            <Field id={`${idPrefix}-time`} label="Preferred Time" type="time" value={f.preferredTime} onChange={set("preferredTime")} error={errors.preferredTime} hint="Optional" />
          </>
        )}
        {withMessage && (
          <Field id={`${idPrefix}-message`} label="Additional Message" textarea rows={3} value={f.message} onChange={set("message")} hint="Optional" className={wide} />
        )}
      </div>

      <div className="mt-5">
        <label htmlFor={`${uid}-consent`} className="flex cursor-pointer items-start gap-3 text-[0.82rem] leading-relaxed text-brown/85">
          <input
            id={`${uid}-consent`}
            name="consent"
            type="checkbox"
            checked={f.consent}
            onChange={set("consent")}
            aria-invalid={!!errors.consent}
            aria-describedby={errors.consent ? `${uid}-consent-err` : undefined}
            className="mt-0.5 size-4 shrink-0 accent-[var(--color-terracotta)]"
          />
          <span>
            {CONSENT_TEXT}{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2 hover:text-terracotta">Privacy policy</Link>
          </span>
        </label>
        {errors.consent && <p id={`${uid}-consent-err`} className="mt-1 text-xs text-terracotta-dark">{errors.consent}</p>}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === "sending"} aria-busy={state === "sending"} className="btn-primary group disabled:opacity-70">
          {state === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
          {submitLabel}
        </button>
        <a href={`tel:${SITE.primaryTel}`} className="btn-ghost">
          <Phone className="size-4" aria-hidden /> Call Now
        </a>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        {resolvedKind === "free_service"
          ? "Your question is answered by Astro Raj and sent to your email address. "
          : resolvedKind === "shop"
            ? "Astro Raj will reply about availability and price — nothing is ordered or charged by sending this. "
            : "This is a request, not a confirmed appointment. Astro Raj will contact you to confirm availability. "}
        You can also{" "}
        <a href={whatsappLink(service ? `Hello Astro Raj, I would like to enquire about ${service}.` : undefined)} target="_blank" rel="noopener noreferrer" className="text-terracotta underline underline-offset-2">
          message on WhatsApp
        </a>
        .
      </p>

      <AnimatePresence>
        {state === "error" && result && (
          <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 rounded-lg border border-terracotta/30 bg-terracotta/5 p-4 text-sm text-brown">
            {result.message}{" "}
            <a href={`tel:${SITE.primaryTel}`} className="font-semibold underline">{SITE.primaryDisplay}</a>
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}

const control = (error?: string) =>
  clsx(
    "mt-1.5 w-full rounded-xl border bg-warm px-4 py-3 text-sm text-brown outline-none transition-[border-color,box-shadow] duration-300 focus:shadow-[0_0_0_3px_rgb(169_87_50/0.14)]",
    error ? "border-terracotta" : "border-brown/15 focus:border-terracotta/60",
  );

function Label({ id, label, required, hint }: { id: string; label: string; required?: boolean; hint?: string }) {
  return (
    <label htmlFor={id} className="text-sm font-medium text-brown">
      {label}
      {required ? "*" : hint ? <span className="ml-1.5 font-normal text-muted">({hint})</span> : null}
    </label>
  );
}

function Field({
  id, label, value, onChange, error, required, type = "text", textarea, rows = 3, hint, autoComplete, className,
}: {
  id: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error?: string; required?: boolean; type?: string; textarea?: boolean; rows?: number; hint?: string; autoComplete?: string; className?: string;
}) {
  const a11y = { "aria-invalid": !!error, "aria-describedby": error ? `${id}-err` : undefined, "aria-required": required || undefined };
  return (
    <div className={className}>
      <Label id={id} label={label} required={required} hint={hint} />
      {textarea ? (
        <textarea id={id} rows={rows} value={value} onChange={onChange} {...a11y} className={control(error)} />
      ) : (
        <input id={id} type={type} value={value} onChange={onChange} autoComplete={autoComplete} {...a11y} className={control(error)} />
      )}
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-terracotta-dark">{error}</p>}
    </div>
  );
}

function Select({
  id, label, value, onChange, error, required, hint, options, className,
}: {
  id: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  error?: string; required?: boolean; hint?: string; options: readonly string[]; className?: string;
}) {
  return (
    <div className={className}>
      <Label id={id} label={label} required={required} hint={hint} />
      <select id={id} value={value} onChange={onChange} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={clsx(control(error), "appearance-auto")}>
        {!id.endsWith("-cards") && <option value="">{required ? "Please choose" : id.endsWith("-calltime") ? "No preference" : "Not sure / general"}</option>}
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-terracotta-dark">{error}</p>}
    </div>
  );
}
