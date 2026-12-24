"use client";

import { useLabels } from "@/shared/i18n";
import { readinessLabels } from "../../constants/readinessLabels";
import type { BuildReadiness } from "../../types/build";
import styles from "./ReadinessBadge.module.scss";

const RADIUS = 6;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function toneFor(missingPercent: number) {
  if (missingPercent === 0) return styles.ready;
  if (missingPercent <= 25) return styles.close;
  if (missingPercent <= 60) return styles.halfway;
  return styles.far;
}

interface ReadinessBadgeProps {
  readiness: BuildReadiness | null;
  className?: string;
}

const ReadinessBadge = ({ readiness, className = "" }: ReadinessBadgeProps) => {
  const labels = useLabels(readinessLabels);

  if (!readiness) {
    return (
      <span
        className={`${styles.badge} ${styles.empty} ${className}`}
        title={labels.noDataHint}
      >
        {labels.noData}
      </span>
    );
  }

  const { missingPercent, missingBlocks, totalBlocks } = readiness;
  const hint =
    missingPercent === 0
      ? labels.readyHint(totalBlocks)
      : labels.missingHint(missingBlocks, totalBlocks);

  return (
    <span
      className={`${styles.badge} ${toneFor(missingPercent)} ${className}`}
      title={hint}
    >
      <svg className={styles.ring} viewBox="0 0 16 16" aria-hidden="true">
        <circle className={styles.track} cx="8" cy="8" r={RADIUS} />
        <circle
          className={styles.value}
          cx="8"
          cy="8"
          r={RADIUS}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={(CIRCUMFERENCE * missingPercent) / 100}
        />
      </svg>
      <span className={styles.visuallyHidden}>{hint}</span>
      <span aria-hidden="true">
        {missingPercent === 0
          ? labels.ready
          : labels.missing(missingPercent)}
      </span>
    </span>
  );
};

export default ReadinessBadge;
