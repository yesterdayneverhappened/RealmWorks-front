import CommentIcon from "@/entities/builds/ui/icons/CommentIcon";
import DownloadIcon from "@/entities/builds/ui/icons/DownloadIcon";
import HeartIcon from "@/entities/builds/ui/icons/HeartIcon";
import UserInline from "@/entities/users/ui/UserInline/UserInline";
import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import styles from "../UploadBuild/UploadBuild.module.scss";

interface BuildPreviewCardProps {
  selectedCategory: string;
  selectedTags: string[];
}

const BuildPreviewCard = ({
  selectedCategory,
  selectedTags,
}: BuildPreviewCardProps) => {
  const { preview } = uploadBuildLabels;

  return (
    <section className={styles.previewCard}>
      <div className={styles.previewHeader}>
        <h2 className={styles.previewTitle}>
          {uploadBuildLabels.previewTitle}
        </h2>
        <span className={styles.previewBadge}>
          {uploadBuildLabels.draftStatus}
        </span>
      </div>

      <div className={styles.previewImage}>
        <span>{selectedCategory}</span>
      </div>

      <div className={styles.previewBody}>
        <div className={styles.previewMeta}>
          <h3 className={styles.previewName}>{preview.title}</h3>

          <span className={styles.previewLikes}>
            <span className={styles.previewLikeIcon}>
              <HeartIcon />
            </span>
            {preview.likes}
          </span>
        </div>

        <UserInline name={preview.author} tone="gold" />

        {selectedTags.length > 0 ? (
          <div className={styles.previewTags}>
            {selectedTags.map((tag) => (
              <span key={tag} className={styles.previewTag}>
                #{tag}
              </span>
            ))}
          </div>
        ) : null}

        <div className={styles.previewStats}>
          <span>
            <DownloadIcon />
            {preview.downloads}
          </span>
          <span>
            <CommentIcon />
            {preview.comments}
          </span>
        </div>
      </div>
    </section>
  );
};

export default BuildPreviewCard;
