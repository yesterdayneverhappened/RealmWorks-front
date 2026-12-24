import Link from "next/link";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { mainBlockLabels } from "../../constants/mainBlockLabels";
import LayerPreview from "../LayerPreview/LayerPreview";
import styles from "./MainBlock.module.scss";

const MainBlock = async () => {
  const labels = await getLabels(mainBlockLabels);

  return (
    <section className={styles.banner}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>{labels.eyebrow}</span>
        <h1 className={styles.title}>{labels.title}</h1>
        <p className={styles.description}>{labels.description}</p>

        <div className={styles.actions}>
          <Link href="/upload" className={styles.primaryAction}>
            {labels.actions.upload}
          </Link>
          <Link href="/categories" className={styles.secondaryAction}>
            {labels.actions.categories}
          </Link>
        </div>
      </div>

      <LayerPreview />
    </section>
  );
};

export default MainBlock;
