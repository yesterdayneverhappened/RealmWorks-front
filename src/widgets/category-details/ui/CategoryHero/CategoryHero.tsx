import Link from "next/link";
import type { BuildSort } from "@/entities/builds/types/build";
import { categoryContent } from "@/entities/categories/constants/categoryLabels";
import type { CategoryDetails } from "@/entities/categories/types/category";
import { formatCount } from "@/shared/lib/format-count";
import { categoryDetailsLabels } from "../../constants/categoryDetailsLabels";
import { categoryHref } from "../../lib/category-href";
import styles from "./CategoryHero.module.scss";

interface CategoryHeroProps {
  category: CategoryDetails;
  sort: BuildSort;
  tag?: string;
}

const CategoryHero = ({ category, sort, tag }: CategoryHeroProps) => {
  const content = categoryContent(category.slug);
  const stats = [
    {
      id: "builds",
      label: categoryDetailsLabels.stats.builds,
      value: category.buildsCount,
    },
    {
      id: "creators",
      label: categoryDetailsLabels.stats.creators,
      value: category.stats.creators,
    },
    {
      id: "downloads",
      label: categoryDetailsLabels.stats.downloads,
      value: category.stats.downloads,
    },
  ];

  return (
    <>
      <header className={styles.header}>
        <div className={styles.intro}>
          <nav
            className={styles.breadcrumb}
            aria-label={categoryDetailsLabels.breadcrumbAriaLabel}
          >
            <Link href="/categories" className={styles.breadcrumbLink}>
              {categoryDetailsLabels.breadcrumb}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{category.name}</span>
          </nav>

          <h1 className={styles.title}>{category.name}</h1>
          <p className={styles.description}>{content.description}</p>
        </div>

        <dl className={styles.stats}>
          {stats.map((stat) => (
            <div key={stat.id} className={styles.stat}>
              <dt className={styles.statLabel}>{stat.label}</dt>
              <dd className={styles.statValue}>{formatCount(stat.value)}</dd>
            </div>
          ))}
        </dl>
      </header>

      <section
        className={styles.toolbar}
        aria-label={categoryDetailsLabels.toolbarAriaLabel}
      >
        {category.topTags.length > 0 ? (
          <div className={styles.group}>
            <span className={styles.groupLabel}>
              {categoryDetailsLabels.tagsLabel}
            </span>
            <Link
              href={categoryHref(category.slug, { sort })}
              scroll={false}
              className={`${styles.chip} ${tag ? "" : styles.chipActive}`}
              aria-current={tag ? undefined : "true"}
            >
              {categoryDetailsLabels.allTags}
            </Link>
            {category.topTags.map((item) => {
              const isActive = item.slug === tag;

              return (
                <Link
                  key={item.slug}
                  href={categoryHref(category.slug, {
                    sort,
                    tag: isActive ? undefined : item.slug,
                  })}
                  scroll={false}
                  className={`${styles.chip} ${isActive ? styles.chipActive : ""}`}
                  aria-current={isActive ? "true" : undefined}
                >
                  #{item.name}
                  <span className={styles.chipCount}>{item.count}</span>
                </Link>
              );
            })}
          </div>
        ) : null}

        <div className={styles.group}>
          <span className={styles.groupLabel}>
            {categoryDetailsLabels.sortBy}
          </span>
          {categoryDetailsLabels.sortOptions.map((option) => (
            <Link
              key={option.id}
              href={categoryHref(category.slug, { sort: option.id, tag })}
              scroll={false}
              className={`${styles.sortPill} ${
                sort === option.id ? styles.sortPillActive : ""
              }`}
              aria-current={sort === option.id ? "true" : undefined}
            >
              {option.label}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
};

export default CategoryHero;
