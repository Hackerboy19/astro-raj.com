import { siFacebook, siPinterest, siX, siYoutube } from "simple-icons";
import { SITE } from "@/lib/site";

const ICONS: Record<string, { path?: string; text?: string }> = {
  Facebook: { path: siFacebook.path },
  Twitter: { path: siX.path },
  Pinterest: { path: siPinterest.path },
  YouTube: { path: siYoutube.path },
  LinkedIn: { text: "in" }, // LinkedIn's mark is not available as a free icon; a typographic "in" stands in.
};

/** Astro Raj's social profiles as listed on astro-raj.com. */
export function SocialIcons({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`}>
      {SITE.social.map((s) => {
        const icon = ICONS[s.label];
        return (
          <li key={s.label}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${SITE.name} on ${s.label}`}
              className="grid size-10 place-items-center rounded-full border border-brown/15 text-brown/75 transition-[color,border-color,background-color,transform] duration-300 hover:-translate-y-0.5 hover:border-terracotta hover:bg-terracotta hover:text-warm"
            >
              {icon?.path ? (
                <svg viewBox="0 0 24 24" className="size-[15px]" fill="currentColor" aria-hidden>
                  <path d={icon.path} />
                </svg>
              ) : (
                <span aria-hidden className="font-sans text-[0.85rem] font-bold leading-none">{icon?.text ?? s.label[0]}</span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
