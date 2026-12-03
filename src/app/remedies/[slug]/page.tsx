import { SectionDetail, sectionDetailMetadata, sectionStaticParams } from "@/components/content/SectionRoutes";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sectionStaticParams("remedies");
export const generateMetadata = ({ params }: Props) => sectionDetailMetadata("remedies", params);

export default function Page({ params }: Props) {
  return <SectionDetail section="remedies" params={params} />;
}
