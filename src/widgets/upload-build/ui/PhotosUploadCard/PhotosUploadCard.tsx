import Image from "next/image";
import { useLabels } from "@/shared/i18n";
import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import type { UploadPhoto } from "../../types";
import FileDropzone from "../FileDropzone/FileDropzone";
import UploadIcon from "../icons/UploadIcon";
import styles from "../UploadBuild/UploadBuild.module.scss";

const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const PHOTO_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);
const PHOTO_MAX_BYTES = 10 * 1024 * 1024;

function extensionOf(file: File) {
  return file.name.split(".").pop()?.toLowerCase() ?? "";
}

function isPhoto(file: File) {
  const typeMatches =
    PHOTO_TYPES.has(file.type) || PHOTO_EXTENSIONS.has(extensionOf(file));

  return typeMatches && file.size <= PHOTO_MAX_BYTES;
}

interface PhotosUploadCardProps {
  photos: UploadPhoto[];
  onPhotosChange: (files: File[]) => void;
}

const PhotosUploadCard = ({ photos, onPhotosChange }: PhotosUploadCardProps) => {
  const labels = useLabels(uploadBuildLabels);

  return (
    <section className={styles.card}>
      <div className={styles.sectionHeading}>
        <h2 className={styles.sectionTitle}>{labels.mediaTitle}</h2>
        <p className={styles.sectionDescription}>
          {labels.mediaDescription}
        </p>
      </div>

      <FileDropzone
        title={labels.uploadPhotos}
        hint={labels.coverHint}
        accept="image/png,image/jpeg,image/webp"
        multiple
        icon={<UploadIcon />}
        rejectMessage={labels.photoReject}
        removeLabel={labels.removeFile}
        isAccepted={isPhoto}
        files={photos.map((photo) => photo.file)}
        onFilesChange={onPhotosChange}
        showList={false}
        className={photos.length > 0 ? styles.dropzoneCompact : ""}
      />

      {photos.length > 0 && (
        <ul className={styles.photoGrid}>
          {photos.map((photo, index) => (
            <li key={photo.id} className={styles.photoTile}>
              <Image
                src={photo.url}
                alt={photo.file.name}
                fill
                unoptimized
                sizes="240px"
              />
              {index === 0 && (
                <span className={styles.photoCover}>
                  {labels.coverBadge}
                </span>
              )}
              <button
                type="button"
                className={styles.photoRemove}
                aria-label={`${labels.removeFile} ${photo.file.name}`}
                onClick={() =>
                  onPhotosChange(
                    photos
                      .filter((item) => item.id !== photo.id)
                      .map((item) => item.file),
                  )
                }
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PhotosUploadCard;
