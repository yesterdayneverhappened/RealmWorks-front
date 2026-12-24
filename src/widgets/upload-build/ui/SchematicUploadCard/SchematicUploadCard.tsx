import { useLabels } from "@/shared/i18n";
import { uploadBuildLabels } from "../../constants/uploadBuildLabels";
import FileDropzone from "../FileDropzone/FileDropzone";
import FileIcon from "../icons/FileIcon";
import styles from "../UploadBuild/UploadBuild.module.scss";

const SCHEMATIC_EXTENSIONS = new Set(["schem", "schematic", "litematic"]);

function extensionOf(file: File) {
  return file.name.split(".").pop()?.toLowerCase() ?? "";
}

function isSchematic(file: File) {
  return SCHEMATIC_EXTENSIONS.has(extensionOf(file));
}

interface SchematicUploadCardProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
}

const SchematicUploadCard = ({
  file,
  onFileChange,
}: SchematicUploadCardProps) => {
  const labels = useLabels(uploadBuildLabels);

  return (
    <section className={styles.card}>
      <div className={styles.sectionHeading}>
        <h2 className={styles.sectionTitle}>
          {labels.schematicTitle}
        </h2>
        <p className={styles.sectionDescription}>
          {labels.schematicDescription}
        </p>
      </div>

      <FileDropzone
        title={labels.uploadSchematic}
        hint={labels.schematicHint}
        accept=".schem,.schematic,.litematic"
        icon={<FileIcon />}
        className={styles.schematicDropzone}
        rejectMessage={labels.schematicReject}
        removeLabel={labels.removeFile}
        isAccepted={isSchematic}
        files={file ? [file] : []}
        onFilesChange={(files) => onFileChange(files[0] ?? null)}
      />
    </section>
  );
};

export default SchematicUploadCard;
