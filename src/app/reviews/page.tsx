import { PageHero } from "@/components/content/PageHero";
import { TestimonialGrid } from "@/components/content/Testimonials";
import { testimonials } from "@/lib/content";
import { Reveal } from "@/components/motion/Motion";
import { pageByRoute } from "@/lib/content";
import { pageMetadata, JsonLd, breadcrumbSchema } from "@/lib/seo";

const page = pageByRoute("/reviews")!;
export const metadata = pageMetadata(page);
const crumbs = [
  { name: "Home", path: "/" },
  { name: "Reviews", path: "/reviews" },
];
const heading = page.blocks.find((b) => b.type === "h2" && "text" in b);

export default function ReviewsPage() {
  return (
    <>
      <PageHero title={page.h1} crumbs={crumbs} intro={heading && "text" in heading ? heading.text : undefined} />
      <div className="container-x py-14">
        <Reveal>
          <h2 className="display mb-8 border-t border-line pt-7 text-display-6">Customer feedback</h2>
        </Reveal>
        <TestimonialGrid items={testimonials} />
      </div>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}
