import Link from "next/link";
import { categoryDetailsLabels } from "../../constants/categoryDetailsLabels";
import styles from "./CategoryMissing.module.scss";

interface CategoryMissingProps {
  reason: "missing" | "error";
}

const CategoryMissing = ({ reason }: CategoryMissingProps) => {
  return (
    <section className={styles.missing} role={reason === "error" ? "alert" : undefined}>
      <h1 className={styles.title}>
        {reason === "error"
          ? categoryDetailsLabels.loadError
          : categoryDetailsLabels.missingTitle}
      </h1>
      {reason === "missing" ? (
        <p className={styles.description}>
          {categoryDetailsLabels.missingDescription}
        </p>
      ) : null}
      <Link href="/categories" className={styles.action}>
        {categoryDetailsLabels.missingAction}
      </Link>
    </section>
  );
};

export default CategoryMissing;
