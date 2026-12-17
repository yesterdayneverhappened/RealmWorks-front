import Link from "next/link";
import { getCategoriesOnServer } from "@/entities/categories/api/get-categories.server";
import { categoryContent } from "@/entities/categories/constants/categoryLabels";
import { resolveCategoryCover } from "@/entities/categories/lib/resolve-category-cover";
import type { CategorySummary } from "@/entities/categories/types/category";
import CategoryCover from "@/entities/categories/ui/CategoryCover/CategoryCover";
import { getFileUrlOnServer } from "@/entities/files/api/get-file-url.server";
import { categoriesExploreLabels } from "../../constants/categoriesExploreLabels";
import PopularCreators from "../PopularCreators/PopularCreators";
import styles from "./CategoriesExplore.module.scss";

function byPopularity(first: CategorySummary, second: CategorySummary) {
  return (
    second.buildsCount - first.buildsCount ||
    first.name.localeCompare(second.name)
  );
}

const CategoriesExplore = async () => {
  const categories = await getCategoriesOnServer().catch((error: unknown) => {
    console.error("Failed to load categories", error);
    return null;
  });

  const sorted = [...(categories ?? [])].sort(byPopularity);
  const covers = await Promise.all(
    sorted.map((category) =>
      resolveCategoryCover(category.coverPhoto, getFileUrlOnServer),
    ),
  );

  const stats = [
    {
      id: "categories",
      label: categoriesExploreLabels.stats.categories,
      value: sorted.length,
    },
    {
      id: "builds",
      label: categoriesExploreLabels.stats.builds,
      value: sorted.reduce((total, category) => total + category.buildsCount, 0),
    },
    {
      id: "active",
      label: categoriesExploreLabels.stats.active,
      value: sorted.filter((category) => category.buildsCount > 0).length,
    },
  ];

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.intro}>
          <h1 className={styles.title}>{categoriesExploreLabels.title}</h1>
          <p className={styles.description}>
            {categoriesExploreLabels.description}
          </p>
        </div>

        {categories ? (
          <dl className={styles.stats}>
            {stats.map((stat) => (
              <div key={stat.id} className={styles.stat}>
                <dt className={styles.statLabel}>{stat.label}</dt>
                <dd className={styles.statValue}>
                  {stat.value.toLocaleString("en-US")}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </header>

      <section aria-label={categoriesExploreLabels.categoriesAriaLabel}>
        {!categories ? (
          <p className={styles.state} role="alert">
            {categoriesExploreLabels.loadError}
          </p>
        ) : sorted.length === 0 ? (
          <p className={styles.state}>{categoriesExploreLabels.empty}</p>
        ) : (
          <div className={styles.grid}>
            {sorted.map((category, index) => {
              const content = categoryContent(category.slug);
              const isEmpty = category.buildsCount === 0;

              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className={`${styles.card} ${isEmpty ? styles.cardEmpty : ""}`}
                >
                  <CategoryCover
                    imageUrl={covers[index]}
                    tone={content.tone}
                    sizes="(max-width: 700px) 100vw, (max-width: 1200px) 50vw, 320px"
                    className={styles.cover}
                  >
                    <span className={styles.count}>
                      {categoriesExploreLabels.buildsCount(category.buildsCount)}
                    </span>
                  </CategoryCover>

                  <span className={styles.body}>
                    <span className={styles.name}>{category.name}</span>
                    <span className={styles.cardDescription}>
                      {content.description}
                    </span>
                    <span className={styles.action}>
                      {isEmpty
                        ? categoriesExploreLabels.emptyLabel
                        : `${categoriesExploreLabels.viewLabel} →`}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <PopularCreators />
    </main>
  );
};

export default CategoriesExplore;
