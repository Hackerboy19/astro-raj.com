"use client";

import { useEffect, useRef } from "react";

/** Decorative zodiac-wheel line drawing (purely ornamental, hidden from assistive tech). Slowly rotates with scroll via GSAP. */
export function Ornament({ className, spin = true }: { className?: string; spin?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!spin || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled || !ref.current) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.to(ref.current, { rotate: 60, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 1.2 } });
        gsap.fromTo(ref.current!.querySelectorAll("[data-draw]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 2.4, ease: "power2.out", stagger: 0.08 });
      });
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [spin]);

  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  const houses = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <svg ref={ref} viewBox="0 0 400 400" fill="none" stroke="currentColor" aria-hidden className={className}>
      <circle data-draw pathLength={1} strokeDasharray="1" cx="200" cy="200" r="196" strokeWidth="1" />
      <circle data-draw pathLength={1} strokeDasharray="1" cx="200" cy="200" r="170" strokeWidth="0.75" />
      <circle data-draw pathLength={1} strokeDasharray="1" cx="200" cy="200" r="120" strokeWidth="0.75" />
      <circle cx="200" cy="200" r="60" strokeWidth="0.75" strokeDasharray="2 5" />
      {houses.map((a) => (
        <line key={a} x1="200" y1="30" x2="200" y2="80" strokeWidth="0.75" transform={`rotate(${a} 200 200)`} />
      ))}
      {ticks.map((a) => (
        <line key={a} x1="200" y1="4" x2="200" y2="14" strokeWidth="0.6" transform={`rotate(${a} 200 200)`} />
      ))}
      <path data-draw pathLength={1} strokeDasharray="1" d="M200 80 L304 260 L96 260 Z" strokeWidth="0.75" />
      <path data-draw pathLength={1} strokeDasharray="1" d="M200 320 L96 140 L304 140 Z" strokeWidth="0.75" />
    </svg>
  );
}
