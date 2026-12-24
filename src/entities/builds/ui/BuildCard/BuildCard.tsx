"use client";

import Image from "next/image";
import Link from "next/link";
import { categoryName } from "@/entities/categories/constants/categoryLabels";
import { useMediaCover } from "@/entities/files/hooks/useMediaCover";
import TagsList from "@/entities/tags/ui/TagsList/TagsList";
import UserInline from "@/entities/users/ui/UserInline/UserInline";
import { useLocale } from "@/shared/i18n";
import { formatCount } from "@/shared/lib/format-count";
import type { BuildCardData, BuildPreviewTone } from "../../types/build-card";
import CommentIcon from "../icons/CommentIcon";
import DownloadIcon from "../icons/DownloadIcon";
import HeartIcon from "../icons/HeartIcon";
import ReadinessBadge from "../ReadinessBadge/ReadinessBadge";
import styles from "./BuildCards.module.scss";

interface BuildCardProps {
  build: BuildCardData;
}

const previewToneClass: Record<BuildPreviewTone, string> = {
  emerald: styles.previewEmerald,
  amber: styles.previewAmber,
  ocean: styles.previewOcean,
  violet: styles.previewViolet,
  sakura: styles.previewSakura,
  stone: styles.previewStone,
};

const BuildCard = ({ build }: BuildCardProps) => {
  const cover = useMediaCover(build.imageUrl);
  const locale = useLocale();
  const sized = cover.ratio !== null;

  return (
    <Link href={`/builds/${build.id}`} className={styles.cardLink}>
      <article className={styles.card}>
        <div
          className={`${styles.preview} ${previewToneClass[build.previewTone]} ${
            sized ? styles.previewSized : ""
          } ${cover.showPlaceholder && cover.showImage ? styles.previewPending : ""} ${
            cover.ready ? styles.previewReady : ""
          }`}
          style={sized ? { aspectRatio: cover.ratio ?? undefined } : undefined}
        >
          {cover.showImage && build.imageUrl ? (
            <Image
              src={build.imageUrl}
              alt={build.title}
              fill
              unoptimized
              sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 432px"
              className={styles.previewImage}
              ref={cover.ref}
              onLoad={cover.onLoad}
              onError={cover.onError}
            />
          ) : null}

          <span className={styles.previewLabel}>
            {categoryName(undefined, build.category, locale)}
          </span>

          {build.readiness !== undefined ? (
            <ReadinessBadge
              readiness={build.readiness}
              className={styles.previewReadiness}
            />
          ) : null}
        </div>

        <div className={styles.details}>
          <div className={styles.meta}>
            <h2 className={styles.title}>{build.title}</h2>

            <span className={styles.likes}>
              <span className={styles.likeIcon}>
                <HeartIcon />
              </span>
              {formatCount(build.likes)}
            </span>
          </div>

          <UserInline
            name={build.author.name}
            avatarUrl={build.author.avatarUrl}
            tone={build.author.avatarTone}
          />

          <TagsList tags={build.tags} />

          <div className={styles.stats}>
            <span className={styles.stat}>
              <DownloadIcon />
              {formatCount(build.downloads)}
            </span>

            <span className={styles.stat}>
              <CommentIcon />
              {formatCount(build.comments)}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default BuildCard;
