import { SectionDetail, sectionDetailMetadata, sectionStaticParams } from "@/components/content/SectionRoutes";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sectionStaticParams("predictions");
export const generateMetadata = ({ params }: Props) => sectionDetailMetadata("predictions", params);

export default function Page({ params }: Props) {
  return <SectionDetail section="predictions" params={params} />;
}
