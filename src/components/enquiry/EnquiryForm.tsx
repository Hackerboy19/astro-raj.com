"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Loader2, Phone, Send } from "lucide-react";
import clsx from "clsx";
import { SITE, whatsappLink } from "@/lib/site";

type Props = {
  /** Set for a service enquiry; the service is pre-selected and shown, not typed by the visitor. */
  service?: string;
  /** Preferred date and time are only asked for on the consultation request. */
  withSchedule?: boolean;
  concernLabel?: string;
  submitLabel?: string;
  compact?: boolean;
};

type Fields = { name: string; phone: string; concern: string; preferredDate: string; preferredTime: string; message: string };
const EMPTY: Fields = { name: "", phone: "", concern: "", preferredDate: "", preferredTime: "", message: "" };

export function EnquiryForm({ service, withSchedule = false, concernLabel, submitLabel = "Request a Consultation", compact = false }: Props) {
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [result, setResult] = useState<{ id?: string; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (f.name.trim().length < 2) next.name = "Please enter your full name.";
    if (!/^[+0-9][0-9\s-]{7,15}$/.test(f.phone.trim())) next.phone = "Please enter a valid mobile number.";
    if (f.concern.trim().length < 3) next.concern = service ? "Please tell us about your enquiry." : "Please tell us your main concern.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setState("sending");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...f, service: service ?? null }),
      });
      const data = (await res.json().catch(() => ({}))) as { enquiryId?: string; message?: string; errors?: typeof errors };
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        setState("error");
        setResult({ message: data.message || "We couldn't send your request." });
        return;
      }
      setState("done");
      setResult({ id: data.enquiryId, message: data.message || "Request received." });
      setF(EMPTY);
    } catch {
      setState("error");
      setResult({ message: "We couldn't send your request. Please call or WhatsApp us." });
    }
  }

  if (state === "done") {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl border border-olive/30 bg-olive/[0.07] p-6">
        <p className="flex items-center gap-2 font-display text-[1.5rem] text-brown">
          <Check className="size-5 text-olive" aria-hidden /> Request received
        </p>
        <p className="mt-2 text-sm leading-relaxed text-brown/85">{result?.message}</p>
        {result?.id && (
          <div className="mt-4">
            <p className="text-xs text-muted">Your enquiry number</p>
            <div className="mt-1 flex items-center gap-2">
              <code className="rounded-md bg-warm px-3 py-2 font-mono text-[1.05rem] tracking-wider text-brown">{result.id}</code>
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
              Keep this number for reference. A time is confirmed only once Astro Raj has spoken to you.
            </p>
          </div>
        )}
        <button type="button" onClick={() => { setState("idle"); setResult(null); }} className="btn-ghost mt-6 !py-2 text-sm">
          Send another request
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="w-full">
      {service && (
        <div className="mb-5 rounded-lg border border-line bg-sand/60 px-4 py-3">
          <p className="text-xs text-muted">Enquiry about</p>
          <p className="font-display text-[1.2rem] leading-tight text-brown">{service}</p>
        </div>
      )}

      <div className={clsx("grid grid-cols-1 gap-4", !compact && "sm:grid-cols-2")}>
        <Field id="eq-name" label="Full Name" required value={f.name} onChange={set("name")} error={errors.name} autoComplete="name" />
        <Field id="eq-phone" label="Mobile Number" required type="tel" value={f.phone} onChange={set("phone")} error={errors.phone} autoComplete="tel" />
        <Field
          id="eq-concern"
          label={concernLabel ?? (service ? "Your enquiry" : "Main Concern / Consultation Topic")}
          required
          textarea
          rows={compact ? 3 : 3}
          value={f.concern}
          onChange={set("concern")}
          error={errors.concern}
          className={clsx(!compact && "sm:col-span-2")}
        />
        {withSchedule && (
          <>
            <Field id="eq-date" label="Preferred Date" type="date" value={f.preferredDate} onChange={set("preferredDate")} error={errors.preferredDate} hint="Optional" />
            <Field id="eq-time" label="Preferred Time" type="time" value={f.preferredTime} onChange={set("preferredTime")} error={errors.preferredTime} hint="Optional" />
          </>
        )}
        <Field
          id="eq-message"
          label="Additional Message"
          textarea
          rows={3}
          value={f.message}
          onChange={set("message")}
          hint="Optional"
          className={clsx(!compact && "sm:col-span-2")}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={state === "sending"} className="btn-primary group disabled:opacity-70">
          {state === "sending" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
          {submitLabel}
        </button>
        <a href={`tel:${SITE.primaryTel}`} className="btn-ghost">
          <Phone className="size-4" aria-hidden /> Call Now
        </a>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-muted">
        This is a request, not a confirmed appointment. Astro Raj will contact you to confirm availability. You can also{" "}
        <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="text-terracotta underline underline-offset-2">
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

function Field({
  id, label, value, onChange, error, required, type = "text", textarea, rows = 3, hint, autoComplete, className,
}: {
  id: string; label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error?: string; required?: boolean; type?: string; textarea?: boolean; rows?: number; hint?: string; autoComplete?: string; className?: string;
}) {
  const cls = clsx(
    "mt-1.5 w-full rounded-xl border bg-warm px-4 py-3 text-sm text-brown outline-none transition-[border-color,box-shadow] duration-300 focus:shadow-[0_0_0_3px_rgb(169_87_50/0.14)]",
    error ? "border-terracotta" : "border-brown/15 focus:border-terracotta/60",
  );
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-medium text-brown">
        {label}
        {required ? "*" : hint ? <span className="ml-1.5 font-normal text-muted">({hint})</span> : null}
      </label>
      {textarea ? (
        <textarea id={id} rows={rows} value={value} onChange={onChange} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={cls} />
      ) : (
        <input id={id} type={type} value={value} onChange={onChange} autoComplete={autoComplete} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} className={cls} />
      )}
      {error && <p id={`${id}-err`} className="mt-1 text-xs text-terracotta-dark">{error}</p>}
    </div>
  );
}
