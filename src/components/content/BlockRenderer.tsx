import Image from "next/image";
import type { Block } from "@/lib/content";
import { Reveal } from "@/components/motion/Motion";

type Img = Extract<Block, { type: "img" }>;
type Txt = Exclude<Block, Img>;

type Node =
  | { kind: "heading"; level: 2 | 3 | 4; text: string }
  | { kind: "lead"; text: string }
  | { kind: "para"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "gallery"; images: Img[] }
  | { kind: "quote"; text: string };

const isLeadLine = (t: string) => t.length <= 120 && !/[.!:,;]$/.test(t.trim()) && !/^\(/.test(t);

/** Groups the flat block list from the source page into readable structures. Text is never rewritten. */
function toNodes(blocks: Block[]): { body: Node[]; topics: string[] } {
  // Headings at the very end with no content after them are keyword headings from the old page footer.
  let end = blocks.length;
  const topics: string[] = [];
  while (end > 0 && /^h[2-5]$/.test(blocks[end - 1].type)) {
    topics.unshift((blocks[end - 1] as Txt).text);
    end--;
  }
  const out: Node[] = [];
  for (let i = 0; i < end; i++) {
    const b = blocks[i];
    if (b.type === "img") {
      const last = out[out.length - 1];
      if (last?.kind === "gallery") last.images.push(b);
      else out.push({ kind: "gallery", images: [b] });
      continue;
    }
    if (b.type === "li") {
      const last = out[out.length - 1];
      if (last?.kind === "list") last.items.push(b.text);
      else out.push({ kind: "list", items: [b.text] });
      continue;
    }
    if (b.type === "blockquote") {
      out.push({ kind: "quote", text: b.text });
      continue;
    }
    if (b.type === "p") {
      const next = blocks[i + 1];
      if (isLeadLine(b.text) && next && next.type === "p" && next.text.length > 120) out.push({ kind: "lead", text: b.text });
      else out.push({ kind: "para", text: b.text });
      continue;
    }
    const level = b.type === "h2" ? 2 : b.type === "h3" ? 3 : 4;
    out.push({ kind: "heading", level, text: b.text });
  }
  return { body: out, topics };
}

function Gallery({ images, eager }: { images: Img[]; eager?: boolean }) {
  if (images.length === 1) {
    const im = images[0];
    const small = im.width < 560;
    return (
      <figure className={small ? "mx-auto my-8 max-w-md" : "my-10"}>
        <div className="group overflow-hidden rounded-2xl border border-brown/[0.08] bg-sand shadow-soft">
          <Image
            src={im.src}
            alt={im.alt}
            width={im.width}
            height={im.height}
            sizes={small ? "(min-width: 768px) 448px, 100vw" : "(min-width: 1024px) 760px, 100vw"}
            className="h-auto w-full transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-[1.03]"
            priority={eager}
          />
        </div>
      </figure>
    );
  }
  return (
    <div className="my-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
      {images.map((im) => (
        <figure key={im.src} className="group overflow-hidden rounded-xl border border-brown/[0.08] bg-sand shadow-soft">
          <Image src={im.src} alt={im.alt} width={im.width} height={im.height} sizes="(min-width: 768px) 250px, 50vw" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[var(--ease-out-soft)] group-hover:scale-[1.05]" />
        </figure>
      ))}
    </div>
  );
}

export function BlockRenderer({ blocks }: { blocks: Block[] }) {
  const { body, topics } = toNodes(blocks);
  return (
    <div className="prose-vedic">
      {body.map((n, i) => {
        switch (n.kind) {
          case "gallery":
            return (
              <Reveal key={i}>
                <Gallery images={n.images} eager={i === 0} />
              </Reveal>
            );
          case "heading": {
            const cls = n.level === 2 ? "display mt-14 text-[2rem] leading-tight sm:text-[2.35rem]" : n.level === 3 ? "display mt-10 text-[1.6rem] leading-snug" : "mt-8 text-lg font-semibold text-brown";
            const Tag = (`h${n.level}` as "h2" | "h3" | "h4");
            return (
              <Reveal key={i}>
                <Tag className={cls}>{n.text}</Tag>
              </Reveal>
            );
          }
          case "lead":
            return (
              <Reveal key={i}>
                <h3 className="display mt-10 flex items-baseline gap-3 text-[1.5rem] leading-snug text-terracotta-dark">
                  <span aria-hidden className="translate-y-[-0.15em] text-sm text-gold">✦</span>
                  {n.text}
                </h3>
              </Reveal>
            );
          case "list":
            return (
              <ul key={i} className="my-6 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {n.items.map((it, j) => (
                  <li key={j} className="flex gap-3 rounded-xl border border-brown/[0.06] bg-warm px-4 py-3 text-[0.95rem] leading-relaxed">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rotate-45 bg-gold" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote key={i} className="my-8 border-l-2 border-gold pl-6 font-display text-xl italic text-brown">
                {n.text}
              </blockquote>
            );
          default:
            return (
              <p key={i} className="mt-4 whitespace-pre-line">
                {n.text}
              </p>
            );
        }
      })}
      {topics.length > 0 && (
        <div className="mt-14 border-t border-brown/[0.08] pt-8">
          <p className="eyebrow mb-4">Topics on this page</p>
          <ul className="flex flex-wrap gap-2">
            {topics.map((t) => (
              <li key={t} className="rounded-full border border-brown/10 bg-warm px-3.5 py-1.5 text-xs font-medium text-muted">
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
