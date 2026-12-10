import styles from "./BuildDetailsSkeleton.module.scss";

const BuildDetailsSkeleton = () => {
  return (
    <main className={styles.page} aria-hidden="true">
      <div className={styles.hero} />

      <div className={styles.columns}>
        <div className={styles.main}>
          <div className={styles.block} />
          <div className={styles.block} />
        </div>
        <div className={styles.side} />
      </div>
    </main>
  );
};

export default BuildDetailsSkeleton;
