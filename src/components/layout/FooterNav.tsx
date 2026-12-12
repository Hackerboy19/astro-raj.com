"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import clsx from "clsx";
import type { NavLink } from "@/lib/nav";

/**
 * Footer link group. Renders as a plain list on tablet and desktop, and as an accessible
 * accordion on phones so the footer stays short. Server-rendered expanded, so the links are
 * always in the document for crawlers and for anyone without JavaScript.
 */
export function FooterNav({ title, links, className }: { title: string; links: NavLink[]; className?: string }) {
  const [isPhone, setIsPhone] = useState(false);
  const [open, setOpen] = useState(false);
  const id = useId();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const apply = () => setIsPhone(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  const expanded = !isPhone || open;

  return (
    <div className={clsx("border-b border-line pb-4 sm:border-0 sm:pb-0", className)}>
      {isPhone ? (
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="flex min-h-11 w-full items-center justify-between gap-3 text-left text-sm font-semibold text-brown"
        >
          {title}
          <ChevronDown className={clsx("size-4 text-muted transition-transform duration-300", open && "rotate-180")} aria-hidden />
        </button>
      ) : (
        <h2 className="text-sm font-semibold text-brown">{title}</h2>
      )}
      <ul
        id={id}
        hidden={!expanded}
        className="mt-4 space-y-2.5 max-sm:mt-3 max-sm:space-y-0"
      >
        {links.map((l) => (
          <li key={l.href}>
            <Link
              href={l.href}
              className="group inline-flex items-center gap-2 py-1 text-sm leading-snug text-brown/80 transition-colors hover:text-terracotta max-sm:min-h-11 max-sm:py-2"
            >
              <span aria-hidden className="h-px w-3 shrink-0 -translate-x-1 bg-terracotta opacity-0 transition-[translate,opacity] duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
