import { useLabels } from "@/shared/i18n";
import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import styles from "../UploadBuild/UploadBuild.module.scss";

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

interface PublishChecklistProps {
  items: ChecklistItem[];
}

const PublishChecklist = ({ items }: PublishChecklistProps) => {
  const labels = useLabels(uploadBuildLabels);
  const doneCount = items.filter((item) => item.done).length;

  return (
    <section className={styles.checklistCard}>
      <div className={styles.checklistHeading}>
        <h2 className={styles.sectionTitle}>
          {labels.publishChecklistTitle}
        </h2>
        <span className={styles.checklistCount}>
          {doneCount}/{items.length}
        </span>
      </div>
      <ul className={styles.checklist}>
        {items.map((item) => (
          <li
            key={item.id}
            className={item.done ? styles.checklistDone : undefined}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default PublishChecklist;
