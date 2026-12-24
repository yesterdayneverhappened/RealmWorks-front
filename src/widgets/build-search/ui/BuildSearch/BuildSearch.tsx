"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { getBuildBlocks } from "@/entities/builds/api/get-build-blocks";
import { useInfiniteBuilds } from "@/entities/builds/hooks/useInfiniteBuilds";
import { mapBuildToCard } from "@/entities/builds/lib/map-build-to-card";
import type { Build } from "@/entities/builds/types/build";
import BuildCard from "@/entities/builds/ui/BuildCard/BuildCard";
import BuildCardSkeleton from "@/entities/builds/ui/BuildCardSkeleton/BuildCardSkeleton";
import { getCategories } from "@/entities/categories/api/get-categories";
import { categoryName } from "@/entities/categories/constants/categoryLabels";
import { MINECRAFT_BLOCKS } from "@/entities/schematic/constants/minecraftBlocks";
import { getTags } from "@/entities/tags/api/get-tags";
import { mockCreators } from "@/entities/users/constants/mockUsers";
import UserCard from "@/entities/users/ui/UserCard/UserCard";
import { useLabels, useLocale } from "@/shared/i18n";
import { useDebouncedValue } from "@/shared/lib/use-debounced-value";
import { useInView } from "@/shared/lib/use-in-view";
import Button from "@/shared/ui/Button/Button";
import { SearchInput } from "@/shared/ui/SearchInput";
import {
  buildSearchLabels,
  type MissingLimitId,
  type SortId,
} from "../../constants/buildSearchLabels";
import { useBlockInventory } from "../../lib/useBlockInventory";
import InventoryFilter from "../InventoryFilter/InventoryFilter";
import SearchFilters from "../SearchFilters/SearchFilters";
import styles from "./BuildSearch.module.scss";

const SKELETON_KEYS = ["first", "second", "third"];
const SEARCH_DELAY_MS = 300;
const LOOKUP_STALE_MS = 5 * 60_000;

interface ActiveFilter {
  id: string;
  label: string;
  remove: () => void;
}

function uniqueBuilds(pages: Build[][]): Build[] {
  const seen = new Set<string>();

  return pages.flat().filter((build) => {
    if (seen.has(build.id)) return false;
    seen.add(build.id);
    return true;
  });
}

interface BuildSearchProps {
  initialCategory?: string;
  initialTag?: string;
}

const BuildSearch = ({ initialCategory, initialTag }: BuildSearchProps) => {
  const locale = useLocale();
  const labels = useLabels(buildSearchLabels);
  const [query, setQuery] = useState("");
  const [categoryKey, setCategoryKey] = useState<string | null>(
    initialCategory ?? null,
  );
  const [tagKeys, setTagKeys] = useState<string[]>(
    initialTag ? [initialTag] : [],
  );
  const [missingLimit, setMissingLimit] = useState<MissingLimitId>("any");
  const [sort, setSort] = useState<SortId>("newest");
  const inventory = useBlockInventory();
  const search = useDebouncedValue(query.trim(), SEARCH_DELAY_MS);

  const categoriesQuery = useQuery({
    queryKey: ["categories", "options"],
    queryFn: getCategories,
    staleTime: LOOKUP_STALE_MS,
  });
  const tagsQuery = useQuery({
    queryKey: ["tags", "options"],
    queryFn: getTags,
    staleTime: LOOKUP_STALE_MS,
  });
  const blocksQuery = useQuery({
    queryKey: ["builds", "blocks"],
    queryFn: getBuildBlocks,
    staleTime: LOOKUP_STALE_MS,
  });

  const categories = categoriesQuery.data ?? [];
  const tags = tagsQuery.data ?? [];

  /** URL params may carry either a slug or a display name. */
  const category = categories.find(
    (item) => item.slug === categoryKey || item.name === categoryKey,
  );
  const selectedTags = tagKeys.map(
    (key) =>
      tags.find((tag) => tag.slug === key || tag.name === key)?.slug ?? key,
  );

  /** Blocks used by published builds come first, then the rest of the game catalog. */
  const suggestions = useMemo(() => {
    const used = (blocksQuery.data ?? [])
      .toSorted((first, second) => second.builds - first.builds)
      .map(({ block }) => block.replace(/^minecraft:/, ""));

    return [...new Set([...used, ...MINECRAFT_BLOCKS])];
  }, [blocksQuery.data]);

  const items = inventory.items ?? [];
  const have = items.map((item) => `${item.block}=${item.count}`).join(",");
  const effectiveSort = sort === "match" && !have ? "newest" : sort;
  const maxMissing =
    missingLimit === "any" ? undefined : Number.parseInt(missingLimit, 10);

  const isReady =
    inventory.items !== null &&
    (!categoryKey || categoriesQuery.isFetched) &&
    (tagKeys.length === 0 || tagsQuery.isFetched);

  const {
    data,
    hasNextPage,
    fetchNextPage,
    refetch,
    isFetching,
    isPending,
    isFetchingNextPage,
    isError,
  } = useInfiniteBuilds({
    startPage: 1,
    enabled: isReady,
    search: search || undefined,
    sort: effectiveSort,
    categoryId: category?.id,
    tags: selectedTags.join(","),
    have: have || undefined,
    maxMissing,
  });

  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: "400px" });

  useEffect(() => {
    if (inView && hasNextPage && !isFetching && !isError) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetching, isError, fetchNextPage]);

  const builds = uniqueBuilds(data?.pages.map((page) => page.data) ?? []);
  const total = data?.pages[0]?.meta.total ?? 0;
  const isInitialLoading = isPending && !isError;
  const isFinished =
    !!data && !hasNextPage && !isFetchingNextPage && builds.length > 0;

  const toggleTag = (slug: string) =>
    setTagKeys((current) =>
      selectedTags.includes(slug)
        ? current.filter((_, index) => selectedTags[index] !== slug)
        : [...current, slug],
    );

  const resetFilters = () => {
    setQuery("");
    setCategoryKey(null);
    setTagKeys([]);
    setMissingLimit("any");
  };

  const missingOption = labels.inventory.missingOptions.find(
    (option) => option.id === missingLimit,
  );

  const activeFilters: ActiveFilter[] = [
    ...(category
      ? [
          {
            id: "category",
            label: categoryName(category.slug, category.name, locale),
            remove: () => setCategoryKey(null),
          },
        ]
      : []),
    ...selectedTags.map((slug) => ({
      id: `tag-${slug}`,
      label: `#${tags.find((tag) => tag.slug === slug)?.name ?? slug}`,
      remove: () => toggleTag(slug),
    })),
    ...(have && missingOption && missingLimit !== "any"
      ? [
          {
            id: "missing",
            label: labels.inventory.missingFilter(
              missingOption.id,
              missingOption.label,
            ),
            remove: () => setMissingLimit("any"),
          },
        ]
      : []),
  ];

  const sortOptions = labels.sortOptions.filter(
    (option) => option.id !== "match" || have,
  );

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <span className={styles.eyebrow}>{labels.eyebrow}</span>
        <h1 className={styles.title}>{labels.title}</h1>
        <p className={styles.description}>{labels.description}</p>

        <SearchInput
          className={styles.search}
          value={query}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchAriaLabel}
          onChange={(event) => setQuery(event.target.value)}
        />
      </section>

      <div className={styles.layout}>
        <aside className={styles.sidebar}>
          <SearchFilters
            inventory={
              <InventoryFilter
                items={items}
                suggestions={suggestions}
                missingLimit={missingLimit}
                onAdd={(block, count) => {
                  inventory.add(block, count);
                  if (!have) setSort("match");
                }}
                onRemove={inventory.remove}
                onClear={() => {
                  inventory.clear();
                  setMissingLimit("any");
                }}
                onMissingLimitChange={setMissingLimit}
              />
            }
            categories={categories}
            tags={tags}
            selectedCategory={category?.slug ?? null}
            selectedTags={selectedTags}
            onCategoryChange={setCategoryKey}
            onToggleTag={toggleTag}
            onReset={resetFilters}
          />

          <section className={styles.creatorsCard}>
            <h2 className={styles.creatorsTitle}>
              {labels.creatorsTitle}
            </h2>

            <div className={styles.creatorsList}>
              {mockCreators.slice(0, 3).map((creator) => (
                <UserCard
                  key={creator.id}
                  creator={creator}
                  variant="compact"
                />
              ))}
            </div>
          </section>
        </aside>

        <section
          className={styles.results}
          aria-label={labels.resultsAriaLabel}
        >
          <div className={styles.resultsHeader}>
            <span className={styles.resultsCount} aria-live="polite">
              <strong>{isInitialLoading ? "—" : total}</strong>{" "}
              {labels.resultsSuffix(total)}
            </span>

            <div className={styles.sort}>
              <span className={styles.sortLabel}>
                {labels.sortLabel}
              </span>

              {sortOptions.map((option) => {
                const isActive = effectiveSort === option.id;

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.sortPill} ${isActive ? styles.sortPillActive : ""}`}
                    onClick={() => setSort(option.id)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeFilters.length > 0 ? (
            <div className={styles.activeFilters}>
              {activeFilters.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  className={styles.activeFilter}
                  onClick={filter.remove}
                >
                  {filter.label}
                  <span aria-hidden="true">×</span>
                  <span className={styles.visuallyHidden}>
                    {labels.removeFilterHint}
                  </span>
                </button>
              ))}

              <button
                className={styles.resetInline}
                type="button"
                onClick={resetFilters}
              >
                {labels.resetFilters}
              </button>
            </div>
          ) : null}

          {isError && !data ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>{labels.loadError}</p>
              <Button variant="secondary" onClick={() => refetch()}>
                {labels.retry}
              </Button>
            </div>
          ) : null}

          {!isInitialLoading && !isError && builds.length === 0 ? (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>
                {labels.emptyTitle}
              </p>
              <p className={styles.emptyDescription}>
                {labels.emptyDescription}
              </p>
              <button
                className={styles.resetButton}
                type="button"
                onClick={resetFilters}
              >
                {labels.resetFilters}
              </button>
            </div>
          ) : null}

          {builds.length > 0 || isInitialLoading ? (
            <div className={styles.grid}>
              {builds.map((build) => (
                <BuildCard key={build.id} build={mapBuildToCard(build)} />
              ))}

              {isInitialLoading || isFetchingNextPage
                ? SKELETON_KEYS.map((key) => <BuildCardSkeleton key={key} />)
                : null}
            </div>
          ) : null}

          <div ref={ref} className={styles.footer} aria-live="polite">
            {isError && data ? (
              <div className={styles.footerError}>
                <span>{labels.loadError}</span>
                <Button variant="secondary" onClick={() => fetchNextPage()}>
                  {labels.retry}
                </Button>
              </div>
            ) : null}

            {isFinished ? (
              <span className={styles.end}>{labels.end}</span>
            ) : null}
          </div>
        </section>
      </div>
    </main>
  );
};

export default BuildSearch;
