import { SectionIndex, sectionIndexMetadata } from "@/components/content/SectionRoutes";

export const metadata = sectionIndexMetadata("predictions");

export default function Page() {
  return <SectionIndex section="predictions" groups={["Cricket Prediction", "Market & Other", "More", "Past tournaments (archive)"]} />;
}
