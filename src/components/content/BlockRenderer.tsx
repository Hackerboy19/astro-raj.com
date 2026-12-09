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

/**
 * Source images are 2010s web banners with text baked in, in colours that fight the page.
 * A sandstone mat and hairline present them as material carried over from the original site
 * rather than as this page's art direction; the filter in globals.css takes the edge off the neon.
 */
function Plate({ images, eager }: { images: Img[]; eager?: boolean }) {
  if (images.length === 1) {
    const im = images[0];
    const small = im.width < 560;
    return (
      <figure className={small ? "my-9 max-w-sm" : "my-10 max-w-[min(100%,46rem)]"}>
        <span className="plate block">
          <Image
            src={im.src}
            alt={im.alt}
            width={im.width}
            height={im.height}
            sizes={small ? "(min-width: 768px) 384px, 100vw" : "(min-width: 1024px) 736px, 100vw"}
            className="plate-img"
            priority={eager}
          />
        </span>
      </figure>
    );
  }
  return (
    <div className="my-10 grid max-w-[min(100%,46rem)] grid-cols-2 gap-3 sm:grid-cols-3">
      {images.map((im) => (
        <figure key={im.src} className="plate">
          <Image src={im.src} alt={im.alt} width={im.width} height={im.height} sizes="(min-width: 768px) 230px, 45vw" className="plate-img aspect-[4/3] object-cover" />
        </figure>
      ))}
    </div>
  );
}

export function BlockRenderer({ blocks, skipImage }: { blocks: Block[]; skipImage?: string }) {
  // The page's lead image is shown in the page hero, so it is not repeated in the body.
  const { body, topics } = toNodes(skipImage ? blocks.filter((b) => !(b.type === "img" && b.src === skipImage)) : blocks);
  return (
    <div className="prose-vedic">
      {body.map((n, i) => {
        switch (n.kind) {
          case "gallery":
            return (
              <Reveal key={i}>
                <Plate images={n.images} eager={i === 0} />
              </Reveal>
            );
          case "heading": {
            if (n.level === 2) {
              return (
                <h2 key={i} className="display mt-16 border-t border-line pt-7 text-[2.1rem] leading-[1.15]">
                  {n.text}
                </h2>
              );
            }
            const cls = n.level === 3 ? "display mt-11 text-[1.55rem] leading-snug" : "mt-8 text-[1.05rem] font-semibold text-brown";
            const Tag = `h${n.level}` as "h3" | "h4";
            return (
              <Tag key={i} className={cls}>
                {n.text}
              </Tag>
            );
          }
          case "lead":
            // The source writes these as the reader's own question or worry, so set them apart.
            return (
              <h3 key={i} className="mt-12 border-l-2 border-gold pl-5 font-display text-[1.6rem] italic leading-snug text-terracotta-dark">
                {n.text}
              </h3>
            );
          case "list":
            return (
              <ul key={i} className="my-7 grid grid-cols-1 gap-x-10 sm:grid-cols-2">
                {n.items.map((it, j) => (
                  <li key={j} className="flex gap-3 border-b border-line py-2.5 text-[0.97rem] leading-relaxed">
                    <span aria-hidden className="mt-[0.62em] size-1 shrink-0 rotate-45 bg-gold" />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            );
          case "quote":
            return (
              <blockquote key={i} className="my-9 border-l-2 border-gold pl-6 font-display text-xl italic text-brown">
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
        <div className="mt-16 border-t border-line pt-7">
          <p className="mb-4 text-sm font-semibold text-brown">Also covered on this page</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            {topics.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
