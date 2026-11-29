import styles from "./BuildCardSkeleton.module.scss";

const BuildCardSkeleton = () => {
  return (
    <div className={styles.card} aria-hidden="true">
      <div className={styles.preview} />

      <div className={styles.details}>
        <div className={styles.meta}>
          <span className={`${styles.line} ${styles.title}`} />
          <span className={`${styles.line} ${styles.likes}`} />
        </div>
        <span className={`${styles.line} ${styles.author}`} />

        <div className={styles.tags}>
          <span className={`${styles.line} ${styles.tag}`} />
          <span className={`${styles.line} ${styles.tag}`} />
        </div>

        <span className={`${styles.line} ${styles.stats}`} />
      </div>
    </div>
  );
};

export default BuildCardSkeleton;
