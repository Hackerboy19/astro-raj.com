import { SectionIndex, sectionIndexMetadata } from "@/components/content/SectionRoutes";

export const metadata = sectionIndexMetadata("remedies");

export default function Page() {
  return <SectionIndex section="remedies" />;
}
