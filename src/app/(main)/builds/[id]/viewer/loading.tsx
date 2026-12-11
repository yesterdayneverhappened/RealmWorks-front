import styles from "./loading.module.scss";

const Loading = () => {
  return (
    <div className={styles.screen} aria-hidden="true">
      <span className={styles.spinner} />
    </div>
  );
};

export default Loading;
