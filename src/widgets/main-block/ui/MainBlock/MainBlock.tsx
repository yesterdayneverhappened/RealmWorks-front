import Link from "next/link";
import { mainBlockLabels } from "../../constants/mainBlockLabels";
import LayerPreview from "../LayerPreview/LayerPreview";
import styles from "./MainBlock.module.scss";

const MainBlock = () => {
  return (
    <section className={styles.banner}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>{mainBlockLabels.eyebrow}</span>
        <h1 className={styles.title}>{mainBlockLabels.title}</h1>
        <p className={styles.description}>{mainBlockLabels.description}</p>

        <div className={styles.actions}>
          <Link href="/upload" className={styles.primaryAction}>
            {mainBlockLabels.actions.upload}
          </Link>
          <Link href="/categories" className={styles.secondaryAction}>
            {mainBlockLabels.actions.categories}
          </Link>
        </div>
      </div>

      <LayerPreview />
    </section>
  );
};

export default MainBlock;
