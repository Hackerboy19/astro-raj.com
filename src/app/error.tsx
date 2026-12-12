"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <section className="container-x grid min-h-[60vh] place-items-center py-24 text-center">
      <div>
        <p className="text-sm font-semibold text-terracotta">Something went wrong</p>
        <h1 className="display mt-4 text-display-4">We couldn&apos;t load this page</h1>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-primary">Try again</button>
          <Link href="/" className="btn-ghost">Go to homepage</Link>
        </div>
      </div>
    </section>
  );
}
