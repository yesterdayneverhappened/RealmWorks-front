"use client";

import Image from "next/image";
import Link from "next/link";
import { useMediaCover } from "@/entities/files/hooks/useMediaCover";
import { formatCount } from "@/shared/lib/format-count";
import type { BuildCardData, BuildPreviewTone } from "../../types/build-card";
import HeartIcon from "../icons/HeartIcon";
import styles from "./BuildMiniCard.module.scss";

interface BuildMiniCardProps {
  build: Pick<
    BuildCardData,
    "id" | "title" | "author" | "likes" | "previewTone" | "imageUrl"
  >;
  authorPrefix: string;
}

const previewToneClass: Record<BuildPreviewTone, string> = {
  emerald: styles.previewEmerald,
  amber: styles.previewAmber,
  ocean: styles.previewOcean,
  violet: styles.previewViolet,
  sakura: styles.previewSakura,
  stone: styles.previewStone,
};

const BuildMiniCard = ({ build, authorPrefix }: BuildMiniCardProps) => {
  const cover = useMediaCover(build.imageUrl);

  return (
    <Link href={`/builds/${build.id}`} className={styles.cardLink}>
      <article className={styles.card}>
        <div
          className={`${styles.preview} ${previewToneClass[build.previewTone]} ${
            cover.ready ? styles.previewFilled : ""
          } ${cover.showPlaceholder && cover.showImage ? styles.previewPending : ""}`}
        >
          {cover.showImage && build.imageUrl ? (
            <Image
              src={build.imageUrl}
              alt=""
              fill
              unoptimized
              sizes="(max-width: 700px) 100vw, 320px"
              className={styles.previewImage}
              ref={cover.ref}
              onLoad={cover.onLoad}
              onError={cover.onError}
            />
          ) : null}
        </div>

        <div className={styles.details}>
          <h3 className={styles.title}>{build.title}</h3>

          <div className={styles.meta}>
            <span className={styles.author}>
              {authorPrefix} {build.author.name}
            </span>

            <span className={styles.likes}>
              <span className={styles.likeIcon}>
                <HeartIcon />
              </span>
              {formatCount(build.likes)}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default BuildMiniCard;
