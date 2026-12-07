"use client";

import { type DragEvent, type ReactNode, useRef, useState } from "react";
import styles from "../UploadBuild/UploadBuild.module.scss";

interface FileDropzoneProps {
  title: string;
  hint: string;
  accept: string;
  multiple?: boolean;
  icon: ReactNode;
  className?: string;
  rejectMessage: string;
  removeLabel: string;
  isAccepted: (file: File) => boolean;
  files?: File[];
  onFilesChange?: (files: File[]) => void;
  showList?: boolean;
}

function fileKey(file: File) {
  return `${file.name}:${file.size}:${file.lastModified}`;
}

const FileDropzone = ({
  title,
  hint,
  accept,
  multiple = false,
  icon,
  className = "",
  rejectMessage,
  removeLabel,
  isAccepted,
  files: filesProp,
  onFilesChange,
  showList = true,
}: FileDropzoneProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const [internalFiles, setInternalFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [hasRejected, setHasRejected] = useState(false);
  const files = filesProp ?? internalFiles;

  const updateFiles = (next: File[]) => {
    if (onFilesChange) {
      onFilesChange(next);
      return;
    }

    setInternalFiles(next);
  };

  const addFiles = (incoming: File[]) => {
    const accepted = incoming.filter(isAccepted);
    setHasRejected(accepted.length !== incoming.length);

    if (accepted.length === 0) {
      return;
    }

    const next = multiple ? [...files] : [];

    for (const file of multiple ? accepted : accepted.slice(0, 1)) {
      const key = fileKey(file);

      if (!next.some((item) => fileKey(item) === key)) {
        next.push(file);
      }
    }

    updateFiles(next);
  };

  const handleDragEnter = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    dragDepth.current -= 1;

    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  };

  return (
    <>
      <label
        className={`${styles.dropzone} ${
          isDragging ? styles.dropzoneDragging : ""
        } ${className}`}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {icon}
        <span className={styles.dropzoneTitle}>{title}</span>
        <span className={styles.dropzoneHint}>{hint}</span>

        <input
          ref={inputRef}
          className={styles.fileInput}
          type="file"
          accept={accept}
          multiple={multiple}
          onClick={(event) => event.stopPropagation()}
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
      </label>

      {showList && files.length > 0 && (
        <ul className={styles.fileList}>
          {files.map((file) => (
            <li key={fileKey(file)} className={styles.fileItem}>
              <span className={styles.fileName}>{file.name}</span>
              <button
                type="button"
                className={styles.removeFile}
                onClick={() =>
                  updateFiles(
                    files.filter((item) => fileKey(item) !== fileKey(file)),
                  )
                }
              >
                {removeLabel}
              </button>
            </li>
          ))}
        </ul>
      )}

      {hasRejected && (
        <p className={styles.dropzoneError} role="alert">
          {rejectMessage}
        </p>
      )}
    </>
  );
};

export default FileDropzone;
