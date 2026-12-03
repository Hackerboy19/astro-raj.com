"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type Ctx = { open: boolean; setOpen: (v: boolean) => void; toggle: () => void };

const MobileNavContext = createContext<Ctx | null>(null);

/** Shares the mobile menu drawer between the header button and the bottom tab bar. */
export function MobileNavProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const value = useMemo<Ctx>(() => ({ open, setOpen, toggle: () => setOpen(!open) }), [open]);
  return <MobileNavContext.Provider value={value}>{children}</MobileNavContext.Provider>;
}

export function useMobileNav() {
  const ctx = useContext(MobileNavContext);
  if (!ctx) throw new Error("useMobileNav must be used inside MobileNavProvider");
  return ctx;
}
