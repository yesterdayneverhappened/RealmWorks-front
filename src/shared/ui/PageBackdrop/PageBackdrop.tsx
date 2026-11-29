import type { ReactNode } from "react";
import styles from "./PageBackdrop.module.scss";

interface PageBackdropProps {
  children: ReactNode;
}

const PageBackdrop = ({ children }: PageBackdropProps) => {
  return (
    <div className={styles.page}>
      <div className={styles.ambient} aria-hidden="true">
        <span className={`${styles.wash} ${styles.washPurple}`} />
        <span className={`${styles.wash} ${styles.washCyan}`} />
        <span className={`${styles.wash} ${styles.washPink}`} />
      </div>

      {children}
    </div>
  );
};

export default PageBackdrop;
