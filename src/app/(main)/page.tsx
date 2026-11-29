import { PageBackdrop } from "@/shared/ui/PageBackdrop";
import { BuildsFeed } from "@/widgets/builds-feed";
import { FilterSortBar } from "@/widgets/filter-sort-bar";
import { Header } from "@/widgets/headers";
import { MainBlock } from "@/widgets/main-block";

const Page = () => {
  return (
    <PageBackdrop>
      <Header activeItem="explore" />
      <main>
        <MainBlock />
        <FilterSortBar />
        <BuildsFeed />
      </main>
    </PageBackdrop>
  );
};

export default Page;
