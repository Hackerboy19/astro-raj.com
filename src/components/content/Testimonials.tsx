import { Quote } from "lucide-react";
import { testimonials } from "@/lib/content";

/** Customer feedback exactly as published on astro-raj.com (shown site-wide there under "Customer Feedback"). */
export function TestimonialMarquee() {
  const half = Math.ceil(testimonials.length / 2);
  const rows = [testimonials.slice(0, half), testimonials.slice(half)];
  return (
    <div className="space-y-4 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
      {rows.map((row, r) => (
        <div key={r} className="group flex overflow-hidden">
          <ul
            className="flex shrink-0 gap-4 pr-4 motion-safe:animate-[marquee_80s_linear_infinite] group-hover:[animation-play-state:paused]"
            style={r === 1 ? { animationDirection: "reverse" } : undefined}
          >
            {[...row, ...row].map((t, i) => (
              <li key={i} aria-hidden={i >= row.length} className="card w-[300px] shrink-0 p-5 sm:w-[360px]">
                <Quote className="size-5 text-gold" aria-hidden />
                <p className="mt-3 text-[0.95rem] leading-relaxed text-brown/90">{t}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function TestimonialGrid() {
  return (
    <ul className="columns-1 gap-5 sm:columns-2 lg:columns-3">
      {testimonials.map((t, i) => (
        <li key={i} className="card mb-5 break-inside-avoid p-6">
          <Quote className="size-5 text-gold" aria-hidden />
          <p className="mt-3 leading-relaxed text-brown/90">{t}</p>
        </li>
      ))}
    </ul>
  );
}
