import clsx from "clsx";

/** Editorial section marker: a numeral, a hairline and a short label. Decorative numbering only. */
export function SectionLabel({ n, children, tone = "dark" }: { n: string; children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <p className={clsx("flex items-center gap-4 text-[0.8rem] font-medium uppercase tracking-[0.22em]", tone === "dark" ? "text-muted" : "text-warm/60")}>
      <span className={clsx("font-display text-[1.05rem] normal-case tracking-normal italic", tone === "dark" ? "text-terracotta" : "text-gold")} aria-hidden>
        {n}
      </span>
      <span aria-hidden className={clsx("h-px w-10", tone === "dark" ? "bg-gold/60" : "bg-gold/70")} />
      {children}
    </p>
  );
}
