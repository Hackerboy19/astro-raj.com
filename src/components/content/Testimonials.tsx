"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import clsx from "clsx";

/**
 * Customer feedback published on astro-raj.com, shown verbatim.
 * Only feedback cleared for publication is passed in — see scripts/build-content.mjs and
 * docs/CONTENT-INVENTORY.md for the items withheld pending client/legal approval.
 *
 * Scroll-snap carousel: native touch swipe and keyboard scrolling, with pagination
 * buttons that move one slide at a time. Each quote appears exactly once.
 */
export function TestimonialCarousel({ items }: { items: string[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(1);
  const id = useId();

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    if (!first) return;
    const n = Math.max(1, Math.round(el.clientWidth / (first.offsetWidth + 16)));
    setPerView(n);
    setIndex(Math.round(el.scrollLeft / (first.offsetWidth + 16)));
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const onScroll = () => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    setIndex(Math.round(el.scrollLeft / (first.offsetWidth + 16)));
  };

  const goTo = (i: number) => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return;
    el.scrollTo({ left: i * (first.offsetWidth + 16), behavior: "smooth" });
  };

  const pages = Math.max(1, items.length - perView + 1);
  const atStart = index <= 0;
  const atEnd = index >= pages - 1;

  return (
    <div className="relative">
      <div className="mb-5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          disabled={atStart}
          aria-label="Previous feedback"
          aria-controls={id}
          className="grid size-10 place-items-center rounded-full border border-brown/15 bg-warm text-brown transition-colors enabled:hover:border-terracotta enabled:hover:text-terracotta disabled:opacity-35"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => goTo(index + 1)}
          disabled={atEnd}
          aria-label="Next feedback"
          aria-controls={id}
          className="grid size-10 place-items-center rounded-full border border-brown/15 bg-warm text-brown transition-colors enabled:hover:border-terracotta enabled:hover:text-terracotta disabled:opacity-35"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>

      <ul
        id={id}
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        aria-label="Customer feedback"
        className="flex snap-x snap-mandatory items-stretch gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((t, i) => (
          <li key={i} className="w-[min(86vw,360px)] shrink-0 snap-start">
            <figure className="card flex h-full min-h-[11rem] flex-col p-7">
              <Quote className="size-5 text-gold" aria-hidden />
              <blockquote className="mt-4 font-display text-display-9 leading-[1.45] text-brown">{t}</blockquote>
            </figure>
          </li>
        ))}
      </ul>

      {pages > 1 && (
        <div className="mt-5 flex justify-center gap-2">
          {Array.from({ length: pages }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to feedback ${i + 1} of ${pages}`}
              aria-current={i === index ? "true" : undefined}
              className={clsx("h-1.5 w-7 rounded-full transition-[scale,background-color] duration-300", i === index ? "scale-x-100 bg-terracotta" : "scale-x-[0.43] bg-brown/20 hover:bg-brown/40")}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function TestimonialGrid({ items }: { items: string[] }) {
  return (
    <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
      {items.map((t, i) => (
        <li key={i} className="card mb-5 break-inside-avoid p-6">
          <Quote className="size-5 text-gold" aria-hidden />
          <blockquote className="mt-4 font-display text-display-9 leading-[1.45] text-brown">{t}</blockquote>
        </li>
      ))}
    </ul>
  );
}
