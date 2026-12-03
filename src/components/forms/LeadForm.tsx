"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import clsx from "clsx";
import { SITE } from "@/lib/site";

type Kind = "newsletter" | "callback";
type Status = { state: "idle" | "loading" | "ok" | "error"; message?: string };

const CONFIG: Record<Kind, { name: string; type: string; placeholder: string; label: string; button: string; pattern?: string; autoComplete: string }> = {
  newsletter: { name: "email", type: "email", placeholder: "Your Email Address", label: "Your email address", button: "Sign Up", autoComplete: "email" },
  // "Submit Your Phone No. and We will Call You" — callback form on astro-raj.com
  callback: { name: "phone", type: "tel", placeholder: "Your phone number", label: "Your phone number", button: "Submit", pattern: "^[+0-9][0-9\\s-]{7,15}$", autoComplete: "tel" },
};

export function LeadForm({ kind, className }: { kind: Kind; className?: string }) {
  const c = CONFIG[kind];
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<Status>({ state: "idle" });

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      setStatus({ state: "error", message: kind === "callback" ? "Please enter a valid phone number." : "Please enter a valid email address." });
      return;
    }
    setStatus({ state: "loading" });
    try {
      const res = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ kind, [c.name]: value }) });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message || "Something went wrong.");
      setStatus({ state: "ok", message: data.message });
      setValue("");
    } catch (err) {
      setStatus({ state: "error", message: err instanceof Error ? err.message : "Something went wrong." });
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className={clsx("w-full", className)}>
      <div className="flex gap-2 rounded-full border border-brown/15 bg-warm p-1.5 transition-[border-color,box-shadow] duration-300 focus-within:border-terracotta/60 focus-within:shadow-[0_0_0_3px_rgb(169_87_50/0.12)]">
        <label className="sr-only" htmlFor={`lead-${kind}`}>{c.label}</label>
        <input
          id={`lead-${kind}`}
          name={c.name}
          type={c.type}
          required
          pattern={c.pattern}
          autoComplete={c.autoComplete}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={c.placeholder}
          className="min-w-0 flex-1 bg-transparent px-4 text-sm text-brown placeholder:text-muted/80 focus:outline-none"
        />
        <button type="submit" disabled={status.state === "loading"} className="btn-primary group !px-4 !py-2.5 disabled:opacity-70">
          {status.state === "loading" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : status.state === "ok" ? <Check className="size-4" aria-hidden /> : <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />}
          <span>{c.button}</span>
        </button>
      </div>
      <AnimatePresence>
        {status.message && (
          <motion.p
            role={status.state === "error" ? "alert" : "status"}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={clsx("mt-2 px-2 text-xs", status.state === "error" ? "text-terracotta-dark" : "text-olive")}
          >
            {status.message}
            {status.state === "error" && (
              <>
                {" "}You can also call <a className="underline" href={`tel:${SITE.primaryTel}`}>{SITE.primaryDisplay}</a>.
              </>
            )}
          </motion.p>
        )}
      </AnimatePresence>
    </form>
  );
}
