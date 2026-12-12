import Link from "next/link";
import { Ornament } from "@/components/decor/Ornament";

export default function NotFound() {
  return (
    <section className="container-x relative grid min-h-[60vh] place-items-center overflow-hidden py-24 text-center">
      <Ornament className="pointer-events-none absolute size-[480px] text-gold/20" />
      <div className="relative">
        <p className="text-sm font-semibold text-terracotta">Error 404</p>
        <h1 className="display mt-4 text-display-4 sm:text-6xl">Page not found</h1>
        <p className="mx-auto mt-4 max-w-md text-muted">The page you are looking for does not exist or has moved.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-primary">Go to homepage</Link>
          <Link href="/contact" className="btn-ghost">Contact us</Link>
        </div>
      </div>
    </section>
  );
}
