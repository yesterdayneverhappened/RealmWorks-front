import BuildCardSkeleton from "@/entities/builds/ui/BuildCardSkeleton/BuildCardSkeleton";
import styles from "../BuildsFeed/BuildsFeed.module.scss";

const SKELETON_COUNT = 9;

const BuildsFeedSkeleton = () => {
  return (
    <div className={styles.grid} aria-hidden="true">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
        <BuildCardSkeleton key={index} />
      ))}
    </div>
  );
};

export default BuildsFeedSkeleton;
