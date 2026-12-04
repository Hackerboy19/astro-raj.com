"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarPlus, Home, LayoutGrid, MessageCircle, Phone } from "lucide-react";
import clsx from "clsx";
import { SITE, whatsappLink } from "@/lib/site";
import { useMobileNav } from "./MobileNavContext";

/**
 * Fixed bottom navigation for phones. Calling is how this business actually takes bookings,
 * so the phone number is a permanent tab rather than something to scroll for. "Categories"
 * opens the same drawer as the header button.
 */
export function MobileTabBar() {
  const pathname = usePathname();
  const { open, toggle } = useMobileNav();

  const isHome = pathname === "/";
  const isRequest = pathname === "/request-consultation";

  const tab = "flex min-h-[56px] flex-1 flex-col items-center justify-center gap-1 px-1 pt-1.5 text-[0.68rem] font-medium transition-colors";
  const on = "text-terracotta";
  const off = "text-muted hover:text-brown";

  return (
    <nav
      aria-label="Quick navigation"
      data-track-location="mobile_bar"
      className="tabbar fixed z-[45] border-t border-line bg-warm/95 backdrop-blur-md shadow-[0_-6px_24px_-12px_rgb(56_41_31/0.3)]"
      // Plain left/right/bottom so older Android browser engines position it correctly.
      style={{ left: 0, right: 0, bottom: 0, paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="flex items-stretch">
        <li className="flex flex-1">
          <Link href="/" aria-current={isHome ? "page" : undefined} className={clsx(tab, isHome ? on : off)}>
            <Home className="size-[22px]" aria-hidden />
            Home
          </Link>
        </li>
        <li className="flex flex-1">
          <Link href="/request-consultation" aria-current={isRequest ? "page" : undefined} className={clsx(tab, isRequest ? on : off)}>
            <CalendarPlus className="size-[22px]" aria-hidden />
            Request
          </Link>
        </li>
        <li className="flex flex-1">
          <button type="button" onClick={toggle} aria-expanded={open} className={clsx(tab, open ? on : off)}>
            <LayoutGrid className="size-[22px]" aria-hidden />
            Categories
          </button>
        </li>
        <li className="flex flex-1">
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className={clsx(tab, "text-olive hover:text-brown")}>
            <MessageCircle className="size-[22px]" aria-hidden />
            WhatsApp
          </a>
        </li>
        <li className="flex flex-1">
          <a href={`tel:${SITE.primaryTel}`} className={clsx(tab, "text-terracotta hover:text-brown")}>
            <Phone className="size-[22px]" aria-hidden />
            Call Us
          </a>
        </li>
      </ul>
    </nav>
  );
}
