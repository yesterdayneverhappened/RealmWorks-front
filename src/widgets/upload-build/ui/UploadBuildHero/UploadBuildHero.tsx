import { useLabels } from "@/shared/i18n";
import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import styles from "../UploadBuild/UploadBuild.module.scss";

const UploadBuildHero = () => {
  const labels = useLabels(uploadBuildLabels);

  return (
    <section className={styles.hero}>
      <div className={styles.heroContent}>
        <span className={styles.eyebrow}>{labels.eyebrow}</span>
        <h1 className={styles.title}>{labels.title}</h1>
        <p className={styles.description}>{labels.description}</p>
      </div>
      <span className={styles.status}>{labels.draftStatus}</span>
    </section>
  );
};

export default UploadBuildHero;
