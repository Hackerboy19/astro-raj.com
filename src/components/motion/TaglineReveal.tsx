"use client";

import { useEffect, useRef } from "react";
import clsx from "clsx";

/**
 * Large-type moment: each word brightens from a muted tone to the full text colour as it
 * crosses a trigger line, in reading order.
 *
 * One IntersectionObserver watches every word, so there is no scroll listener on the main
 * thread. Under prefers-reduced-motion the words start at full colour and the observer is
 * never created.
 *
 * `lines` is the copy already broken where the thought breaks. Pass real sentences only —
 * this component carries no copy of its own.
 */
export function TaglineReveal({
  lines,
  cite,
  className,
}: {
  lines: string[];
  cite?: string;
  className?: string;
}) {
  const root = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Words render at full colour, so no-JS and reduced-motion readers get the finished
    // text. Muting is switched on only once the observer is about to run.
    el.dataset.reveal = "on";
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.classList.add("is-lit");
          io.unobserve(e.target);
        }
      },
      // A trigger line two thirds down the viewport: words light as they rise past it.
      { rootMargin: "0px 0px -33% 0px", threshold: 1 },
    );
    words.forEach((w) => io.observe(w));
    return () => io.disconnect();
  }, [lines]);

  return (
    <figure className={clsx("tagline-reveal", className)}>
      <p ref={root} className="display max-w-[680px] text-display-6 leading-[1.18] sm:text-display-5">
        {lines.map((line, li) => (
          <span key={li} className="block">
            {line.split(" ").map((word, wi) => (
              <span
                key={wi}
                data-word
                className="tagline-word"
                /* Words on one line share a y, so they cross the trigger together.
                   A short per-word delay makes the line read left to right. */
                style={{ transitionDelay: `${Math.min(wi * 40, 320)}ms` }}
              >
                {word}{" "}
              </span>
            ))}
          </span>
        ))}
      </p>
      {cite ? (
        <figcaption className="mt-5 text-sm text-muted">{cite}</figcaption>
      ) : null}
    </figure>
  );
}
