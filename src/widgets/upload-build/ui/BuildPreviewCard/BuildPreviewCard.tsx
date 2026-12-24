import Image from "next/image";
import CommentIcon from "@/entities/builds/ui/icons/CommentIcon";
import DownloadIcon from "@/entities/builds/ui/icons/DownloadIcon";
import HeartIcon from "@/entities/builds/ui/icons/HeartIcon";
import UserInline from "@/entities/users/ui/UserInline/UserInline";
import { useLabels } from "@/shared/i18n";
import {
  PREVIEW_COUNTS as preview,
  uploadBuildLabels,
} from "../../constants/uploadBuildLabels";
import type { UploadPhoto } from "../../types";
import styles from "../UploadBuild/UploadBuild.module.scss";

interface BuildPreviewCardProps {
  title: string;
  authorName: string;
  selectedCategory: string;
  version: string;
  selectedTags: string[];
  photos: UploadPhoto[];
}

const BuildPreviewCard = ({
  title,
  authorName,
  selectedCategory,
  version,
  selectedTags,
  photos,
}: BuildPreviewCardProps) => {
  const labels = useLabels(uploadBuildLabels);
  const displayTitle = title.trim();
  const cover = photos[0];

  return (
    <section className={styles.previewCard}>
      <div className={styles.previewHeader}>
        <h2 className={styles.previewTitle}>
          {labels.previewTitle}
        </h2>
        <span className={styles.previewBadge}>
          {labels.draftStatus}
        </span>
      </div>

      <div
        className={`${styles.previewImage} ${
          cover ? styles.previewImageFilled : ""
        }`}
      >
        {cover ? (
          <Image
            src={cover.url}
            alt={displayTitle || labels.fields.titlePlaceholder}
            fill
            unoptimized
            sizes="380px"
            className={styles.previewPhoto}
          />
        ) : null}
        <span>
          {[selectedCategory, version].filter(Boolean).join(" · ")}
        </span>
      </div>

      {photos.length > 1 && (
        <ul className={styles.previewStrip}>
          {photos.map((photo, index) => (
            <li key={photo.id}>
              <Image
                src={photo.url}
                alt=""
                width={56}
                height={42}
                unoptimized
                className={index === 0 ? styles.previewStripActive : ""}
              />
            </li>
          ))}
        </ul>
      )}

      <div className={styles.previewBody}>
        <div className={styles.previewMeta}>
          <h3
            className={`${styles.previewName} ${
              displayTitle ? "" : styles.previewNameMuted
            }`}
          >
            {displayTitle || labels.fields.titlePlaceholder}
          </h3>

          <span className={styles.previewLikes}>
            <span className={styles.previewLikeIcon}>
              <HeartIcon />
            </span>
            {preview.likes}
          </span>
        </div>

        {authorName ? <UserInline name={authorName} tone="gold" /> : null}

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
