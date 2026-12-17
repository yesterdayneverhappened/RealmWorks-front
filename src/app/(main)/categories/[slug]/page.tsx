import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { parseBuildSort } from "@/entities/builds/lib/parse-build-sort";
import { getCategoryOnServer } from "@/entities/categories/api/get-category.server";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { BuildsFeed } from "@/widgets/builds-feed";
import { buildsFeedLabels } from "@/widgets/builds-feed/constants/buildsFeedLabels";
import BuildsFeedSkeleton from "@/widgets/builds-feed/ui/BuildsFeedSkeleton/BuildsFeedSkeleton";
import { CategoryHero, CategoryMissing } from "@/widgets/category-details";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; tag?: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryOnServer(slug).catch(() => null);

  return {
    title: category
      ? `${category.name} builds | RealmWorks`
      : "Category | RealmWorks",
  };
}

const CategoryPage = async ({ params, searchParams }: PageProps) => {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const sort = parseBuildSort(query.sort);
  const tag = query.tag?.trim() || undefined;

  let category: Awaited<ReturnType<typeof getCategoryOnServer>>;

  try {
    category = await getCategoryOnServer(slug);
  } catch {
    return (
      <PageBackdrop>
        <CategoryMissing reason="error" />
      </PageBackdrop>
    );
  }

  if (!category) {
    notFound();
  }

  return (
    <PageBackdrop>
      <main>
        <CategoryHero category={category} sort={sort} tag={tag} />
        <Suspense
          key={`${sort}:${tag ?? ""}`}
          fallback={<BuildsFeedSkeleton />}
        >
          <BuildsFeed
            categoryId={category.id}
            sort={sort}
            tags={tag}
            emptyLabel={buildsFeedLabels.emptyCategory}
          />
        </Suspense>
      </main>
    </PageBackdrop>
  );
};

export default CategoryPage;
