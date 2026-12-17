import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { CategoryMissing } from "@/widgets/category-details";

const CategoryNotFound = () => {
  return (
    <PageBackdrop>
      <CategoryMissing reason="missing" />
    </PageBackdrop>
  );
};

export default CategoryNotFound;
