import type { Metadata } from "next";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { BuilderHandbook, builderHandbookLabels } from "@/widgets/builder-handbook";

export async function generateMetadata(): Promise<Metadata> {
  const labels = await getLabels(builderHandbookLabels);

  return {
    title: labels.metaTitle,
    description: labels.metaDescription,
  };
}

const HandbookPage = () => {
  return <BuilderHandbook />;
};

export default HandbookPage;
