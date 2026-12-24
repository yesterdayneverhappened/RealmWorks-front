"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLabels } from "@/shared/i18n";
import { schematicViewerLabels } from "../../constants/schematicViewerLabels";
import styles from "./SchematicDownloadDialog.module.scss";

export type DownloadVariant = "original" | "modified";

interface SchematicDownloadDialogProps {
  open: boolean;
  originalExtension: string;
  modifiedExtension: string;
  replacementCount: number;
  hiddenCount: number;
  onClose: () => void;
  onDownload: (variant: DownloadVariant, removeHidden: boolean) => Promise<void>;
}

const SchematicDownloadDialog = ({
  open,
  originalExtension,
  modifiedExtension,
  replacementCount,
  hiddenCount,
  onClose,
  onDownload,
}: SchematicDownloadDialogProps) => {
  const labels = useLabels(schematicViewerLabels);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [removeHidden, setRemoveHidden] = useState(false);
  const [variant, setVariant] = useState<DownloadVariant>("original");
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const hasModifications = replacementCount > 0 || (removeHidden && hiddenCount > 0);
  const selected = variant === "modified" && !hasModifications ? "original" : variant;

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (open && !dialog.open) {
      setFailed(false);
      setVariant(replacementCount > 0 ? "modified" : "original");
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, replacementCount]);

  const download = async () => {
    setPending(true);
    setFailed(false);

    try {
      await onDownload(selected, removeHidden);
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  const modifiedDescription = [
    replacementCount > 0
      ? labels.replacements(replacementCount)
      : null,
    removeHidden && hiddenCount > 0
      ? `${hiddenCount} ${labels.hiddenRemovedSuffix}`
      : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onKeyDown={(event) => event.stopPropagation()}
    >
      <div className={styles.content}>
        <h2 id={titleId} className={styles.title}>
          {labels.downloadTitle}
        </h2>
        <p className={styles.description}>{labels.downloadDescription}</p>

        <fieldset className={styles.options}>
          <legend className={styles.visuallyHidden}>{labels.downloadTitle}</legend>

          <label
            className={`${styles.option} ${selected === "original" ? styles.optionActive : ""}`}
          >
            <input
              type="radio"
              name="download-variant"
              className={styles.radio}
              checked={selected === "original"}
              onChange={() => setVariant("original")}
            />
            <span className={styles.optionText}>
              <span className={styles.optionTitle}>{labels.downloadOriginal}</span>
              <span className={styles.optionMeta}>
                {labels.downloadOriginalHint} · .{originalExtension}
              </span>
            </span>
          </label>

          <label
            className={`${styles.option} ${selected === "modified" ? styles.optionActive : ""} ${
              hasModifications ? "" : styles.optionDisabled
            }`}
          >
            <input
              type="radio"
              name="download-variant"
              className={styles.radio}
              checked={selected === "modified"}
              disabled={!hasModifications}
              onChange={() => setVariant("modified")}
            />
            <span className={styles.optionText}>
              <span className={styles.optionTitle}>{labels.downloadModified}</span>
              <span className={styles.optionMeta}>
                {hasModifications
                  ? `${modifiedDescription} · .${modifiedExtension}`
                  : labels.downloadModifiedEmpty}
              </span>
            </span>
          </label>
        </fieldset>

        {hiddenCount > 0 ? (
          <label className={styles.checkbox}>
            <input
              type="checkbox"
              checked={removeHidden}
              onChange={(event) => setRemoveHidden(event.target.checked)}
            />
            {labels.downloadRemoveHidden}
          </label>
        ) : null}

        {failed ? (
          <p className={styles.error} role="alert">
            {labels.downloadError}
          </p>
        ) : null}

        <div className={styles.actions}>
          <button type="button" className={styles.secondaryButton} onClick={onClose}>
            {labels.cancel}
          </button>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={pending}
            onClick={() => void download()}
          >
            {pending ? labels.downloadPending : labels.downloadAction}
          </button>
        </div>
      </div>
    </dialog>
  );
};

export default SchematicDownloadDialog;
