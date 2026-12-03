import { ContentPage } from "@/components/content/ContentPage";
import { pageByRoute } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const page = pageByRoute("/about")!;
export const metadata = pageMetadata(page);

export default function Page() {
  return <ContentPage
      page={page}
      crumbs={[{ name: "Home", path: "/" }, { name: "About us", path: "/about" }]}
      portrait={{ src: "/media/astro-raj-portrait-phone.png", alt: "Mr. Rajesh Agarwal, founder of Astro Raj" }}
    />;
}
