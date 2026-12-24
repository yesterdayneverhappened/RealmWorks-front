import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { parseBuildSort } from "@/entities/builds/lib/parse-build-sort";
import { getCategoryOnServer } from "@/entities/categories/api/get-category.server";
import { categoryName } from "@/entities/categories/constants/categoryLabels";
import { getLocale } from "@/shared/i18n/get-locale.server";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { BuildsFeed } from "@/widgets/builds-feed";
import BuildsFeedSkeleton from "@/widgets/builds-feed/ui/BuildsFeedSkeleton/BuildsFeedSkeleton";
import { CategoryHero, CategoryMissing } from "@/widgets/category-details";
import { categoryDetailsLabels } from "@/widgets/category-details/constants/categoryDetailsLabels";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; tag?: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const [category, locale] = await Promise.all([
    getCategoryOnServer(slug).catch(() => null),
    getLocale(),
  ]);
  const labels = categoryDetailsLabels[locale];

  return {
    title: category
      ? labels.metaTitle(categoryName(category.slug, category.name, locale))
      : labels.metaFallback,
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

  const labels = categoryDetailsLabels[await getLocale()];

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
            emptyLabel={labels.emptyBuilds}
          />
        </Suspense>
      </main>
    </PageBackdrop>
  );
};

export default CategoryPage;
