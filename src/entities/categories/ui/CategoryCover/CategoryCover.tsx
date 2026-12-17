"use client";

import Image from "next/image";
import { type ReactNode, useState } from "react";
import type { CategoryTone } from "../../constants/categoryLabels";
import styles from "./CategoryCover.module.scss";

const toneClass: Record<CategoryTone, string> = {
  violet: styles.violet,
  emerald: styles.emerald,
  amber: styles.amber,
  ocean: styles.ocean,
  sakura: styles.sakura,
  stone: styles.stone,
};

interface CategoryCoverProps {
  imageUrl: string | null;
  tone: CategoryTone;
  sizes: string;
  className?: string;
  priority?: boolean;
  children?: ReactNode;
}

const CategoryCover = ({
  imageUrl,
  tone,
  sizes,
  className,
  priority,
  children,
}: CategoryCoverProps) => {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const showImage = imageUrl !== null && status !== "failed";

  return (
    <div
      className={`${styles.cover} ${toneClass[tone]} ${className ?? ""}`}
    >
      {showImage ? (
        <Image
          src={imageUrl}
          alt=""
          fill
          unoptimized
          priority={priority}
          sizes={sizes}
          className={`${styles.image} ${status === "ready" ? styles.imageReady : ""}`}
          onLoad={() => setStatus("ready")}
          onError={() => setStatus("failed")}
        />
      ) : null}

      {children}
    </div>
  );
};

export default CategoryCover;
