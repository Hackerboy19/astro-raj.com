import { SectionIndex, sectionIndexMetadata } from "@/components/content/SectionRoutes";

export const metadata = sectionIndexMetadata("free");

export default function Page() {
  return <SectionIndex section="free" />;
}
