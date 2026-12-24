"use client";

import type { ReactNode } from "react";
import { categoryName } from "@/entities/categories/constants/categoryLabels";
import type { Category } from "@/entities/categories/types/category";
import type { TagOption } from "@/entities/tags/api/get-tags";
import { useLabels, useLocale } from "@/shared/i18n";
import { buildSearchLabels } from "../../constants/buildSearchLabels";
import styles from "../BuildSearch/BuildSearch.module.scss";

interface SearchFiltersProps {
  inventory: ReactNode;
  categories: Category[];
  tags: TagOption[];
  selectedCategory: string | null;
  selectedTags: string[];
  onCategoryChange: (slug: string | null) => void;
  onToggleTag: (slug: string) => void;
  onReset: () => void;
}

const SearchFilters = ({
  inventory,
  categories,
  tags,
  selectedCategory,
  selectedTags,
  onCategoryChange,
  onToggleTag,
  onReset,
}: SearchFiltersProps) => {
  const locale = useLocale();
  const labels = useLabels(buildSearchLabels);

  return (
    <section className={styles.filtersCard} aria-label={labels.filtersAriaLabel}>
      <div className={styles.filtersHeader}>
        <h2 className={styles.filtersTitle}>{labels.filtersTitle}</h2>
        <button className={styles.resetButton} type="button" onClick={onReset}>
          {labels.resetFilters}
        </button>
      </div>

      <div className={styles.group}>{inventory}</div>

      {categories.length > 0 ? (
        <fieldset className={styles.group}>
          <legend className={styles.groupTitle}>{labels.categoriesTitle}</legend>

          <div className={styles.checkList}>
            {[
              { slug: null, name: labels.allCategories },
              ...categories.map((category) => ({
                slug: category.slug,
                name: categoryName(category.slug, category.name, locale),
              })),
            ].map((category) => (
              <label key={category.slug ?? "all"} className={styles.check}>
                <input
                  type="radio"
                  name="category"
                  className={styles.checkInput}
                  checked={selectedCategory === category.slug}
                  onChange={() => onCategoryChange(category.slug)}
                />
                <span className={styles.checkLabel}>{category.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {tags.length > 0 ? (
        <fieldset className={styles.group}>
          <legend className={styles.groupTitle}>{labels.tagsTitle}</legend>

          <div className={styles.tagChips}>
            {tags.map((tag) => {
              const isActive = selectedTags.includes(tag.slug);

              return (
                <button
                  key={tag.slug}
                  type="button"
                  aria-pressed={isActive}
                  className={`${styles.tagChip} ${isActive ? styles.tagChipActive : ""}`}
                  onClick={() => onToggleTag(tag.slug)}
                >
                  #{tag.name}
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}
    </section>
  );
};

export default SearchFilters;
