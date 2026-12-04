"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Phone, X } from "lucide-react";
import clsx from "clsx";
import type { NavGroup } from "@/lib/nav";
import { SITE } from "@/lib/site";
import { useMobileNav } from "./MobileNavContext";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-brown ring-1 ring-gold/40">
        <Image src="/brand-emblem.png" alt="" width={170} height={144} className="h-9 w-auto" priority />
      </span>
      <span className="leading-none">
        <span className="block font-display text-[1.55rem] font-semibold tracking-tight text-brown">{SITE.name}</span>
        {!compact && (
          <span className="mt-1 hidden text-[0.72rem] font-medium text-muted sm:block">{SITE.tagline}</span>
        )}
      </span>
    </span>
  );
}

/** Three bars that morph into a cross. Transforms only, so reduced motion simply snaps. */
function MenuIcon({ open }: { open: boolean }) {
  const bar = "absolute left-1/2 h-px w-5 -translate-x-1/2 bg-current transition-[translate,rotate,opacity,top] duration-300 ease-[var(--ease-out-soft)]";
  return (
    <span aria-hidden className="relative block size-5">
      <span className={clsx(bar, open ? "top-1/2 rotate-45" : "top-[6px]")} />
      <span className={clsx(bar, "top-1/2", open && "opacity-0")} />
      <span className={clsx(bar, open ? "top-1/2 -rotate-45" : "top-[13px]")} />
    </span>
  );
}

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));

export function Header({ nav }: { nav: NavGroup[] }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const { open: drawer, setOpen: setDrawer, toggle: toggleDrawer } = useMobileNav();
  const reduce = useReducedMotion();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(null);
    setDrawer(false);
  }, [pathname, setDrawer]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setDrawer(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setDrawer]);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  const enter = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(label);
  };
  const leave = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 140);
  };

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,border-color] duration-500",
        scrolled ? "border-b border-line bg-ivory/90 shadow-[0_10px_30px_-24px_rgb(56_41_31/0.5)] backdrop-blur-xl" : "border-b border-transparent bg-ivory/0",
      )}
    >
      <div className="container-x flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link href="/" aria-label={`${SITE.name} — home`} className="rounded-lg">
          <BrandMark />
        </Link>

        <nav aria-label="Main" className="hidden xl:block">
          <ul className="flex items-center gap-0.5 2xl:gap-1">
            <li className="flex items-center">
              <Link
                href="/"
                className={clsx("relative whitespace-nowrap px-2.5 py-2 text-[0.88rem] font-medium transition-colors 2xl:px-3", pathname === "/" ? "text-terracotta" : "text-brown hover:text-terracotta")}
              >
                Home
                {pathname === "/" && (
                  <motion.span layoutId="nav-active" className="absolute inset-x-3 -bottom-0.5 h-px bg-terracotta" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                )}
              </Link>
            </li>
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.label} className="relative" onMouseEnter={() => item.columns && enter(item.label)} onMouseLeave={leave}>
                  <div className="flex items-center">
                    <Link
                      href={item.href}
                      className={clsx("relative whitespace-nowrap px-2.5 py-2 text-[0.88rem] font-medium transition-colors 2xl:px-3", active ? "text-terracotta" : "text-brown hover:text-terracotta")}
                    >
                      {item.label}
                      {active && (
                        <motion.span layoutId="nav-active" className="absolute inset-x-3 -bottom-0.5 h-px bg-terracotta" transition={{ type: "spring", stiffness: 420, damping: 34 }} />
                      )}
                    </Link>
                    {item.columns && (
                      <button
                        type="button"
                        aria-label={`Show ${item.label} menu`}
                        aria-expanded={open === item.label}
                        onClick={() => setOpen(open === item.label ? null : item.label)}
                        className="-ml-2 rounded p-1 text-muted hover:text-terracotta"
                      >
                        <ChevronDown className={clsx("size-3.5 transition-transform duration-300", open === item.label && "rotate-180")} />
                      </button>
                    )}
                  </div>
                  <AnimatePresence>{item.columns && open === item.label && <Dropdown item={item} reduce={!!reduce} />}</AnimatePresence>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/request-consultation" className="btn-primary hidden whitespace-nowrap !px-5 !py-2.5 text-[0.84rem] sm:inline-flex">
            <Phone className="size-4" aria-hidden /> Request Consultation
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-brown/15 bg-warm text-brown xl:hidden"
            aria-label="Menu"
            aria-expanded={drawer}
            aria-controls="mobile-drawer"
            onClick={toggleDrawer}
          >
            <MenuIcon open={drawer} />
          </button>
        </div>
      </div>

      <AnimatePresence>{drawer && <MobileDrawer nav={nav} pathname={pathname} onClose={() => setDrawer(false)} />}</AnimatePresence>
    </header>
  );
}

function Dropdown({ item, reduce }: { item: NavGroup; reduce: boolean }) {
  const wide = (item.columns?.length ?? 0) > 1 || (item.columns?.[0].links.length ?? 0) > 8;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={clsx("absolute top-full z-10 pt-3", wide ? "left-1/2 -translate-x-1/2" : "left-0")}
    >
      <div className={clsx("card origin-top p-3", wide ? "grid w-[min(92vw,640px)] gap-x-4" : "w-72", item.columns && item.columns.length > 1 ? "grid-cols-2" : wide ? "grid-cols-2" : "")}>
        {item.columns!.map((col, i) => (
          <div key={i} className={clsx(!col.title && wide && "contents")}>
            {col.title && <p className="px-3 pb-1 pt-2 text-xs font-semibold text-muted">{col.title}</p>}
            {col.links.map((l) => (
              <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm text-brown transition-colors hover:bg-sand hover:text-terracotta">
                {l.label}
              </Link>
            ))}
          </div>
        ))}
        <Link href={item.href} className="col-span-full mt-1 block rounded-lg border-t border-line px-3 pb-1 pt-3 text-sm font-semibold text-terracotta">
          All {item.label.toLowerCase()}
        </Link>
      </div>
    </motion.div>
  );
}

function MobileDrawer({ nav, pathname, onClose }: { nav: NavGroup[]; pathname: string; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const reduce = useReducedMotion();
  return (
    <>
      <motion.div className="fixed inset-0 z-50 bg-brown/30 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} aria-hidden />
      <motion.div
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="fixed inset-y-0 right-0 z-50 flex w-[min(88vw,400px)] flex-col bg-ivory shadow-lift"
        initial={reduce ? { opacity: 0 } : { x: "100%" }}
        animate={reduce ? { opacity: 1 } : { x: 0 }}
        exit={reduce ? { opacity: 0 } : { x: "100%" }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="flex h-[var(--header-h)] items-center justify-between border-b border-line px-5">
          <BrandMark compact />
          <button type="button" onClick={onClose} aria-label="Close menu" className="grid size-11 place-items-center rounded-full border border-brown/15" autoFocus>
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
          <ul>
            <li>
              <Link href="/" className={clsx("block rounded-lg px-3 py-3 text-base font-medium", pathname === "/" ? "text-terracotta" : "text-brown")}>Home</Link>
            </li>
            {nav.map((item) => (
              <li key={item.label} className="border-t border-line">
                <div className="flex items-center">
                  <Link href={item.href} className={clsx("flex-1 rounded-lg px-3 py-3 text-base font-medium", isActive(pathname, item.href) ? "text-terracotta" : "text-brown")}>
                    {item.label}
                  </Link>
                  {item.columns && (
                    <button
                      type="button"
                      className="grid size-11 place-items-center text-muted"
                      aria-expanded={expanded === item.label}
                      aria-label={`Expand ${item.label}`}
                      onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                    >
                      <ChevronDown className={clsx("size-4 transition-transform", expanded === item.label && "rotate-180")} />
                    </button>
                  )}
                </div>
                <AnimatePresence initial={false}>
                  {item.columns && expanded === item.label && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      {item.columns.map((col, i) => (
                        <div key={i} className="pb-2 pl-3">
                          {col.title && <p className="px-3 pt-2 text-xs font-semibold text-muted">{col.title}</p>}
                          {col.links.map((l) => (
                            <Link key={l.href} href={l.href} className={clsx("block rounded-lg px-3 py-2 text-sm", pathname === l.href ? "bg-sand text-terracotta" : "text-brown/85")}>
                              {l.label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
            <li className="border-t border-line">
              <Link href="/payment" className="block rounded-lg px-3 py-3 text-base font-medium text-brown">Payment</Link>
            </li>
            <li className="border-t border-line">
              <Link href="/request-consultation" className="block rounded-lg px-3 py-3 text-base font-semibold text-terracotta">Request Consultation</Link>
            </li>
          </ul>
        </nav>
        <div className="border-t border-line p-5">
          <a href={`tel:${SITE.primaryTel}`} className="btn-primary w-full">
            <Phone className="size-4" aria-hidden /> Call {SITE.primaryDisplay}
          </a>
        </div>
      </motion.div>
    </>
  );
}
