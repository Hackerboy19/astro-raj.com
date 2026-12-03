import { ContentPage } from "@/components/content/ContentPage";
import { pageByRoute } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";

const page = pageByRoute("/privacy-policy")!;
export const metadata = pageMetadata(page);

export default function Page() {
  return <ContentPage page={page} crumbs={[{ name: "Home", path: "/" }, { name: "Privacy Policy", path: "/privacy-policy" }]} />;
}
