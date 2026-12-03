import { SectionDetail, sectionDetailMetadata, sectionStaticParams } from "@/components/content/SectionRoutes";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => sectionStaticParams("services");
export const generateMetadata = ({ params }: Props) => sectionDetailMetadata("services", params);

export default function Page({ params }: Props) {
  return <SectionDetail section="services" params={params} />;
}
