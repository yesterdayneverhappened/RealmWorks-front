"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { BuildSort } from "@/entities/builds/types/build";
import { SearchInput } from "@/shared/ui/SearchInput";
import { filterSortBarLabels } from "../../constants/filterSortBarLabels";
import CategoryChips from "../CategoryChips/CategoryChips";
import styles from "./FilterSortBar.module.scss";

interface FilterSortBarProps {
  search: string;
  sort: BuildSort;
}

function feedHref(search: string, sort: BuildSort) {
  const params = new URLSearchParams();
  const query = search.trim();

  if (query) {
    params.set("search", query);
  }

  if (sort !== "newest") {
    params.set("sort", sort);
  }

  const value = params.toString();

  return value ? `/?${value}` : "/";
}

const FilterSortBar = ({ search, sort }: FilterSortBarProps) => {
  const router = useRouter();
  const [value, setValue] = useState(search);
  const sortRef = useRef(sort);

  useEffect(() => {
    sortRef.current = sort;
  }, [sort]);

  useEffect(() => {
    setValue(search);
  }, [search]);

  useEffect(() => {
    const nextSearch = value.trim();

    if (nextSearch === search) {
      return;
    }

    const timeout = window.setTimeout(() => {
      router.replace(feedHref(nextSearch, sortRef.current), { scroll: false });
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [value, search, router]);

  return (
    <section className={styles.bar} aria-label={filterSortBarLabels.ariaLabel}>
      <div className={styles.topRow}>
        <SearchInput
          className={styles.searchBox}
          aria-label={filterSortBarLabels.searchAriaLabel}
          placeholder={filterSortBarLabels.searchPlaceholder}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />

        <div className={styles.sortGroup}>
          <span className={styles.sortLabel}>{filterSortBarLabels.sortBy}</span>
          {filterSortBarLabels.sortOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className={`${styles.sortPill} ${
                sort === option.id ? styles.sortPillActive : ""
              }`}
              aria-pressed={sort === option.id}
              onClick={() => {
                sortRef.current = option.id;
                router.replace(feedHref(value, option.id), { scroll: false });
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <CategoryChips categories={filterSortBarLabels.categories} />
    </section>
  );
};

export default FilterSortBar;
