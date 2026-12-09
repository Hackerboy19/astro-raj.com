"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PhoneIncoming, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { EnquiryForm } from "@/components/enquiry/EnquiryForm";

/** Floating "Request a callback" button with the callback form in an accessible dialog. */
export function CallbackButton({ services }: { services: string[] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const pathname = usePathname();
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      trigger?.focus();
    };
  }, [open]);

  // Pages that already show a callback or consultation form (home, contact, request page) do not need it.
  if (pathname.startsWith("/admin") || ["/", "/request-consultation", "/contact"].includes(pathname)) return null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="group inline-flex items-center gap-2 rounded-full bg-terracotta px-4 py-3 lg:hidden text-sm font-semibold text-warm shadow-lift transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-terracotta-dark"
      >
        <PhoneIncoming className="size-4 transition-transform duration-300 group-hover:-rotate-12" aria-hidden />
        <span>Request a callback</span>
      </button>
      {/* Portalled to <body>: the floating stack is its own stacking context and would sit under the tab bar. */}
      {mounted && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[90] grid place-items-end bg-brown/40 p-0 sm:place-items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="callback-title"
              className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-ivory p-6 shadow-lift sm:max-w-md sm:rounded-2xl sm:p-8"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-5 flex items-start justify-between gap-4">
                <div>
                  <h2 id="callback-title" className="display text-[1.9rem] leading-tight">Request a callback</h2>
                  <p className="mt-1 text-sm text-muted">Leave your number and Astro Raj will call you back.</p>
                </div>
                <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full border border-brown/15 hover:bg-sand">
                  <X className="size-4" />
                </button>
              </div>
              <EnquiryForm kind="callback" compact idPrefix="fcb" serviceOptions={services} concernLabel="What would you like guidance on?" concernRequired={false} withMessage={false} submitLabel="Request a call back" formName="floating_callback" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
      )}
    </>
  );
}
