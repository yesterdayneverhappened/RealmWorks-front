import { useLabels } from "@/shared/i18n";
import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import styles from "../UploadBuild/UploadBuild.module.scss";

interface UploadFormActionsProps {
  isPublishing: boolean;
}

const UploadFormActions = ({ isPublishing }: UploadFormActionsProps) => {
  const labels = useLabels(uploadBuildLabels);

  return (
    <div className={styles.actions}>
      <button className={styles.saveButton} type="button" disabled={isPublishing}>
        {labels.saveDraft}
      </button>
      <button className={styles.publishButton} type="submit" disabled={isPublishing}>
        {isPublishing ? labels.publishing : labels.publish}
      </button>
    </div>
  );
};

export default UploadFormActions;
