import type { Metadata } from "next";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { BuildSearch, buildSearchLabels } from "@/widgets/build-search";
import { HandbookButton } from "@/widgets/builder-handbook";

interface SearchPageProps {
  searchParams: Promise<{ category?: string; tag?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getLabels(buildSearchLabels)).metaTitle };
}

const SearchPage = async ({ searchParams }: SearchPageProps) => {
  const { category, tag } = await searchParams;

  return (
    <>
      <BuildSearch initialCategory={category} initialTag={tag} />
      <HandbookButton />
    </>
  );
};

export default SearchPage;
