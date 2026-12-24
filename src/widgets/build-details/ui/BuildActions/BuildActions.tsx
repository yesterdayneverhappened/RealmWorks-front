"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { getBuild } from "@/entities/builds/api/get-build";
import { likeBuild, unlikeBuild } from "@/entities/builds/api/like-build";
import { getFileUrl } from "@/entities/files/api/get-file-url";
import { useAuth } from "@/entities/users/model/AuthProvider";
import { LOCALE_TAGS, useLabels, useLocale } from "@/shared/i18n";
import { buildDetailsLabels } from "../../constants/buildDetailsLabels";
import styles from "../BuildDetails/BuildDetails.module.scss";

interface BuildActionsProps {
  buildId: string;
  likes: number;
  downloads: number;
  schematicKey: string | null;
}

const HeartIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M2.084 4.256C1.664 4.867 1.439 5.591 1.439 6.333C1.439 7.866 2.439 8.999 3.439 9.999L7.111 13.553C7.237 13.694 7.392 13.807 7.565 13.884C7.738 13.961 7.925 14 8.114 13.999C8.303 13.998 8.49 13.957 8.662 13.878C8.834 13.799 8.987 13.684 9.111 13.541L12.772 9.999C13.772 8.999 14.772 7.859 14.772 6.333C14.776 5.59 14.553 4.863 14.133 4.25C13.713 3.636 13.116 3.165 12.421 2.899C11.727 2.633 10.968 2.584 10.245 2.76C9.523 2.936 8.871 3.328 8.376 3.883C8.342 3.92 8.3 3.95 8.253 3.97C8.206 3.991 8.156 4.001 8.105 4.001C8.054 4.001 8.003 3.991 7.957 3.97C7.91 3.95 7.868 3.92 7.833 3.883C7.337 3.331 6.685 2.942 5.964 2.768C5.243 2.594 4.486 2.644 3.793 2.909C3.1 3.175 2.504 3.645 2.084 4.256Z"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
  </svg>
);

const DownloadIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M8 2V10M4.667 6.667L8 10L11.333 6.667M2.667 12.667H13.333"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const BuildActions = ({
  buildId,
  likes,
  downloads,
  schematicKey,
}: BuildActionsProps) => {
  const router = useRouter();
  const { status } = useAuth();
  const locale = useLocale();
  const labels = useLabels(buildDetailsLabels);
  const countFormat = new Intl.NumberFormat(LOCALE_TAGS[locale]);
  const interacted = useRef(false);
  const [likesCount, setLikesCount] = useState(likes);
  const [downloadsCount, setDownloadsCount] = useState(downloads);
  const [liked, setLiked] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(false);

  useEffect(() => {
    let active = true;

    getBuild(buildId)
      .then((build) => {
        if (!active || interacted.current) {
          return;
        }

        setLikesCount(build._count.likes);
        setDownloadsCount(build.downloads);
        setLiked(build.isLiked);
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [buildId]);

  const handleDownload = async () => {
    if (!schematicKey || downloading) {
      return;
    }

    setDownloading(true);
    setDownloadError(false);

    try {
      const url = /^https?:\/\//.test(schematicKey)
        ? schematicKey
        : await getFileUrl(schematicKey);

      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      setDownloadError(true);
    } finally {
      setDownloading(false);
    }
  };

  const handleLike = async () => {
    if (status === "loading") {
      return;
    }

    if (status !== "authenticated") {
      router.push("/login");
      return;
    }

    interacted.current = true;
    const nextLiked = !liked;

    setLiked(nextLiked);
    setLikesCount((current) => Math.max(0, current + (nextLiked ? 1 : -1)));

    try {
      if (nextLiked) {
        await likeBuild(buildId);
      } else {
        await unlikeBuild(buildId);
      }
    } catch (error) {
      const statusCode = axios.isAxiosError(error)
        ? error.response?.status
        : undefined;

      if (statusCode === 409 && nextLiked) {
        return;
      }

      setLiked(!nextLiked);
      setLikesCount((current) =>
        Math.max(0, current + (nextLiked ? -1 : 1)),
      );

      if (statusCode === 401) {
        router.push("/login");
      }
    }
  };

  return (
    <aside className={`${styles.card} ${styles.getBuildCard}`}>
      <h2 className={styles.getBuildTitle}>
        {labels.getBuildTitle}
      </h2>

      <div className={styles.statsCard}>
        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            <span className={`${styles.statIcon} ${styles.likesIcon}`}>
              <HeartIcon />
            </span>
            {labels.likesLabel}
          </span>
          <span className={styles.statValue}>{countFormat.format(likesCount)}</span>
        </div>

        <div className={styles.statRow}>
          <span className={styles.statLabel}>
            <span className={`${styles.statIcon} ${styles.downloadsIcon}`}>
              <DownloadIcon />
            </span>
            {labels.downloadsLabel}
          </span>
          <span className={styles.statValue}>
            {countFormat.format(downloadsCount)}
          </span>
        </div>
      </div>

      <div className={styles.actionButtons}>
        <button
          className={styles.downloadButton}
          type="button"
          disabled={!schematicKey || downloading}
          onClick={() => void handleDownload()}
        >
          <DownloadIcon />
          {labels.downloadSchematic}
        </button>
        <button
          className={`${styles.favoriteButton} ${
            liked ? styles.favoriteButtonActive : ""
          }`}
          type="button"
          aria-pressed={liked}
          onClick={() => void handleLike()}
        >
          <HeartIcon />
          {liked
            ? labels.removeFromFavorites
            : labels.addToFavorites}
        </button>
      </div>

      {downloadError ? (
        <p className={styles.inlineError} role="alert">
          {labels.downloadError}
        </p>
      ) : null}
    </aside>
  );
};

export default BuildActions;
