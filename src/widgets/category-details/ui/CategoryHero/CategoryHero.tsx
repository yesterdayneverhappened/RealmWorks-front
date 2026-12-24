import Link from "next/link";
import type { BuildSort } from "@/entities/builds/types/build";
import { categoryContent } from "@/entities/categories/constants/categoryLabels";
import type { CategoryDetails } from "@/entities/categories/types/category";
import { getLocale } from "@/shared/i18n/get-locale.server";
import { formatCount } from "@/shared/lib/format-count";
import { categoryDetailsLabels } from "../../constants/categoryDetailsLabels";
import { categoryHref } from "../../lib/category-href";
import styles from "./CategoryHero.module.scss";

interface CategoryHeroProps {
  category: CategoryDetails;
  sort: BuildSort;
  tag?: string;
}

const CategoryHero = async ({ category, sort, tag }: CategoryHeroProps) => {
  const locale = await getLocale();
  const labels = categoryDetailsLabels[locale];
  const content = categoryContent(category.slug, locale);
  const name = content.name ?? category.name;
  const stats = [
    {
      id: "builds",
      label: labels.stats.builds,
      value: category.buildsCount,
    },
    {
      id: "creators",
      label: labels.stats.creators,
      value: category.stats.creators,
    },
    {
      id: "downloads",
      label: labels.stats.downloads,
      value: category.stats.downloads,
    },
  ];

  return (
    <>
      <header className={styles.header}>
        <div className={styles.intro}>
          <nav
            className={styles.breadcrumb}
            aria-label={labels.breadcrumbAriaLabel}
          >
            <Link href="/categories" className={styles.breadcrumbLink}>
              {labels.breadcrumb}
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>

          <h1 className={styles.title}>{name}</h1>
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
        aria-label={labels.toolbarAriaLabel}
      >
        {category.topTags.length > 0 ? (
          <div className={styles.group}>
            <span className={styles.groupLabel}>
              {labels.tagsLabel}
            </span>
            <Link
              href={categoryHref(category.slug, { sort })}
              scroll={false}
              className={`${styles.chip} ${tag ? "" : styles.chipActive}`}
              aria-current={tag ? undefined : "true"}
            >
              {labels.allTags}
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
            {labels.sortBy}
          </span>
          {labels.sortOptions.map((option) => (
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
