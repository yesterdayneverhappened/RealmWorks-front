import Link from "next/link";
import { getLabels } from "@/shared/i18n/get-locale.server";
import { builderHandbookLabels } from "../../constants/builderHandbookLabels";
import styles from "./HandbookButton.module.scss";

const HandbookButton = async () => {
  const labels = await getLabels(builderHandbookLabels);

  return (
    <Link href="/handbook" className={styles.button} title={labels.openButtonHint}>
      <span className={styles.icon} aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 21V11a8 8 0 0 1 16 0v10" />
          <path d="M8 21v-9a4 4 0 0 1 8 0v9" />
          <path d="M2 21h20" />
        </svg>
      </span>
      <span className={styles.text}>
        <span className={styles.label}>{labels.openButton}</span>
        <span className={styles.hint}>{labels.openButtonHint}</span>
      </span>
    </Link>
  );
};

export default HandbookButton;
