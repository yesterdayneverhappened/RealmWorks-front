import Link from "next/link";
import { formatCount } from "@/shared/lib/format-count";
import type { BuildListItem, BuildPreviewTone } from "../../types/build-card";
import HeartIcon from "../icons/HeartIcon";
import styles from "./BuildMiniCard.module.scss";

interface BuildMiniCardProps {
  build: BuildListItem;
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
  return (
    <Link href={`/builds/${build.id}`} className={styles.cardLink}>
      <article className={styles.card}>
        <div
          className={`${styles.preview} ${previewToneClass[build.previewTone]}`}
        />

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
