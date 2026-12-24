"use client";

import { useEffect, useState } from "react";
import { useInfiniteBuilds } from "@/entities/builds/hooks/useInfiniteBuilds";
import { mapBuildToCard } from "@/entities/builds/lib/map-build-to-card";
import type { Build, BuildSort } from "@/entities/builds/types/build";
import BuildCard from "@/entities/builds/ui/BuildCard/BuildCard";
import BuildCardSkeleton from "@/entities/builds/ui/BuildCardSkeleton/BuildCardSkeleton";
import { useLabels } from "@/shared/i18n";
import { useInView } from "@/shared/lib/use-in-view";
import Button from "@/shared/ui/Button/Button";
import { buildsFeedLabels } from "../../constants/buildsFeedLabels";
import styles from "./BuildsFeedMore.module.scss";

const SKELETON_COUNT = 3;

interface BuildsFeedMoreProps {
  startPage: number;
  hasNextPage: boolean;
  renderedIds: string[];
  search?: string;
  sort?: BuildSort;
  categoryId?: string;
  tags?: string;
}

function collectNewBuilds(pages: Build[][], renderedIds: string[]): Build[] {
  const seen = new Set(renderedIds);
  const builds: Build[] = [];

  for (const build of pages.flat()) {
    if (!seen.has(build.id)) {
      seen.add(build.id);
      builds.push(build);
    }
  }

  return builds;
}

const BuildsFeedMore = ({
  startPage,
  hasNextPage: serverHasNextPage,
  renderedIds,
  search,
  sort,
  categoryId,
  tags,
}: BuildsFeedMoreProps) => {
  const labels = useLabels(buildsFeedLabels);
  const [isStarted, setIsStarted] = useState(false);
  const { ref, inView } = useInView<HTMLDivElement>({ rootMargin: "400px" });

  const {
    data,
    hasNextPage,
    fetchNextPage,
    refetch,
    isFetching,
    isLoading,
    isFetchingNextPage,
    isError,
  } = useInfiniteBuilds({
    startPage,
    enabled: isStarted,
    search,
    sort,
    categoryId,
    tags,
  });

  const canLoadMore = isStarted ? hasNextPage : serverHasNextPage;

  useEffect(() => {
    if (!inView || !canLoadMore || isFetching || isError) {
      return;
    }

    if (!isStarted) {
      setIsStarted(true);
      return;
    }

    fetchNextPage();
  }, [inView, canLoadMore, isFetching, isError, isStarted, fetchNextPage]);

  const builds = collectNewBuilds(
    data?.pages.map((page) => page.data) ?? [],
    renderedIds,
  );
  const isLoadingMore = isLoading || isFetchingNextPage;
  const isFinished = !canLoadMore && !isLoadingMore && !isError;

  const handleRetry = () => {
    if (data) {
      fetchNextPage();
    } else {
      refetch();
    }
  };

  return (
    <>
      {builds.map((build) => (
        <BuildCard key={build.id} build={mapBuildToCard(build)} />
      ))}

      {isLoadingMore &&
        Array.from({ length: SKELETON_COUNT }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
          <BuildCardSkeleton key={index} />
        ))}

      <div ref={ref} className={styles.footer} aria-live="polite">
        {isError && (
          <div className={styles.error}>
            <span>{labels.loadMoreError}</span>
            <Button variant="secondary" onClick={handleRetry}>
              {labels.retry}
            </Button>
          </div>
        )}

        {isFinished && <span className={styles.end}>{labels.end}</span>}
      </div>
    </>
  );
};

export default BuildsFeedMore;
