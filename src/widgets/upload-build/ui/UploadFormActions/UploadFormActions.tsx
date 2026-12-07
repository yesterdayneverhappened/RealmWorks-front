import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import styles from "../UploadBuild/UploadBuild.module.scss";

interface UploadFormActionsProps {
  isPublishing: boolean;
}

const UploadFormActions = ({ isPublishing }: UploadFormActionsProps) => {
  return (
    <div className={styles.actions}>
      <button className={styles.saveButton} type="button" disabled={isPublishing}>
        {uploadBuildLabels.saveDraft}
      </button>
      <button className={styles.publishButton} type="submit" disabled={isPublishing}>
        {isPublishing ? uploadBuildLabels.publishing : uploadBuildLabels.publish}
      </button>
    </div>
  );
};

export default UploadFormActions;
