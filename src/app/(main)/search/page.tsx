import { BuildSearch } from "@/widgets/build-search";

interface SearchPageProps {
  searchParams: Promise<{ category?: string; tag?: string }>;
}

const SearchPage = async ({ searchParams }: SearchPageProps) => {
  const { category, tag } = await searchParams;

  return (
    <BuildSearch initialCategory={category} initialTag={tag} />
  );
};

export default SearchPage;
