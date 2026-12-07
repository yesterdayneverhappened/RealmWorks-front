import { parseBuildSort } from "@/entities/builds/lib/parse-build-sort";
import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { BuildsFeed } from "@/widgets/builds-feed";
import { FilterSortBar } from "@/widgets/filter-sort-bar";
import { MainBlock } from "@/widgets/main-block";

interface PageProps {
  searchParams: Promise<{ search?: string; sort?: string }>;
}

const Page = async ({ searchParams }: PageProps) => {
  const params = await searchParams;
  const search = params.search?.trim() ?? "";
  const sort = parseBuildSort(params.sort);

  return (
    <PageBackdrop>
      <main>
        <MainBlock />
        <FilterSortBar search={search} sort={sort} />
        <BuildsFeed search={search} sort={sort} />
      </main>
    </PageBackdrop>
  );
};

export default Page;
