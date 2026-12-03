import { SectionIndex, sectionIndexMetadata } from "@/components/content/SectionRoutes";

export const metadata = sectionIndexMetadata("services");

export default function Page() {
  return <SectionIndex section="services" />;
}
