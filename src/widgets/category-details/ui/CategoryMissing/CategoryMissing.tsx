import Link from "next/link";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { categoryDetailsLabels } from "../../constants/categoryDetailsLabels";
import styles from "./CategoryMissing.module.scss";

interface CategoryMissingProps {
  reason: "missing" | "error";
}

const CategoryMissing = async ({ reason }: CategoryMissingProps) => {
  const labels = await getLabels(categoryDetailsLabels);

  return (
    <section className={styles.missing} role={reason === "error" ? "alert" : undefined}>
      <h1 className={styles.title}>
        {reason === "error"
          ? labels.loadError
          : labels.missingTitle}
      </h1>
      {reason === "missing" ? (
        <p className={styles.description}>
          {labels.missingDescription}
        </p>
      ) : null}
      <Link href="/categories" className={styles.action}>
        {labels.missingAction}
      </Link>
    </section>
  );
};

export default CategoryMissing;
