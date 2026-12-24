import type { Metadata } from "next";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { CategoriesExplore } from "@/widgets/categories-explore";
import { categoryDetailsLabels } from "@/widgets/category-details/constants/categoryDetailsLabels";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLabels(categoryDetailsLabels)).listMetaTitle };
}

const CategoriesPage = () => {
  return (
    <PageBackdrop>
      <CategoriesExplore />
    </PageBackdrop>
  );
};

export default CategoriesPage;
