import clsx from "clsx";

/** Editorial section marker: a hairline and a short label. */
export function SectionLabel({ children, tone = "dark" }: { n?: string; children: React.ReactNode; tone?: "dark" | "light" }) {
  return (
    <p className={clsx("flex items-center gap-4 text-[0.8rem] font-medium", tone === "dark" ? "text-muted" : "text-warm/60")}>
      <span aria-hidden className={clsx("h-px w-10", tone === "dark" ? "bg-gold/60" : "bg-gold/70")} />
      {children}
    </p>
  );
}
