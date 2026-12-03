import { ContentPage } from "@/components/content/ContentPage";
import { pageByRoute } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const page = pageByRoute("/disclaimer")!;
export const metadata = pageMetadata(page);

export default function Page() {
  return <ContentPage page={page} crumbs={[{ name: "Home", path: "/" }, { name: "Disclaimer", path: "/disclaimer" }]} />;
}
