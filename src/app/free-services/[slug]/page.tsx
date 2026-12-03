import { SectionDetail, sectionDetailMetadata, sectionStaticParams } from "@/components/content/SectionRoutes";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sectionStaticParams("free");
export const generateMetadata = ({ params }: Props) => sectionDetailMetadata("free", params);

export default function Page({ params }: Props) {
  return <SectionDetail section="free" params={params} />;
}
