import type { Metadata } from "next";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { CategoriesExplore } from "@/widgets/categories-explore";

export const metadata: Metadata = {
  title: "Categories | RealmWorks",
};

const CategoriesPage = () => {
  return (
    <PageBackdrop>
      <CategoriesExplore />
    </PageBackdrop>
  );
};

export default CategoriesPage;
