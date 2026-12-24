"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useMediaCover } from "@/entities/files/hooks/useMediaCover";
import { useLabels } from "@/shared/i18n";
import { buildDetailsLabels } from "../../constants/buildDetailsLabels";
import styles from "./BuildGallery.module.scss";

interface BuildGalleryProps {
  title: string;
  photos: string[];
}

const Chevron = ({ direction }: { direction: "left" | "right" }) => (
  <svg
    width="28"
    height="28"
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d={direction === "left" ? "M17 7L10 14L17 21" : "M11 7L18 14L11 21"}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const GalleryThumbnail = ({
  photo,
  index,
  active,
  onSelect,
}: {
  photo: string;
  index: number;
  active: boolean;
  onSelect: (index: number) => void;
}) => {
  const cover = useMediaCover(photo);
  const labels = useLabels(buildDetailsLabels);

  return (
    <button
      type="button"
      className={`${styles.thumbnail} ${styles.toneSky} ${
        cover.ready ? styles.thumbnailFilled : ""
      } ${active ? styles.thumbnailActive : ""}`}
      aria-label={`${labels.galleryThumbnailAriaLabel} ${index + 1}`}
      aria-pressed={active}
      onClick={() => onSelect(index)}
    >
      {cover.showImage ? (
        <Image
          src={photo}
          alt=""
          fill
          unoptimized
          sizes="180px"
          className={styles.thumbnailImage}
          ref={cover.ref}
          onLoad={cover.onLoad}
          onError={cover.onError}
        />
      ) : null}
    </button>
  );
};

const BuildGallery = ({ title, photos }: BuildGalleryProps) => {
  const labels = useLabels(buildDetailsLabels);
  const [activeIndex, setActiveIndex] = useState(0);
  const safeIndex = Math.min(activeIndex, Math.max(photos.length - 1, 0));
  const activePhoto = photos[safeIndex];
  const cover = useMediaCover(activePhoto);
  const showHeroImage = cover.showImage;
  const canBrowse = photos.length > 1;

  const showPrevious = useCallback(() => {
    setActiveIndex((current) => {
      const index = Math.min(current, Math.max(photos.length - 1, 0));

      return (index - 1 + photos.length) % photos.length;
    });
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) => {
      const index = Math.min(current, Math.max(photos.length - 1, 0));

      return (index + 1) % photos.length;
    });
  }, [photos.length]);

  useEffect(() => {
    if (!canBrowse) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;

      if (
        target instanceof HTMLElement &&
        target.closest("input, textarea, [contenteditable='true']")
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        showPrevious();
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canBrowse, showNext, showPrevious]);

  return (
    <section
      className={styles.gallery}
      aria-label={labels.galleryAriaLabel}
    >
      <div
        className={`${styles.hero} ${styles.toneSky} ${
          showHeroImage ? styles.heroFilled : ""
        } ${cover.showPlaceholder && showHeroImage ? styles.heroPending : ""}`}
      >
        {showHeroImage && activePhoto ? (
          <>
            <Image
              src={activePhoto}
              alt=""
              fill
              unoptimized
              sizes="100vw"
              className={styles.heroBlur}
              aria-hidden="true"
              ref={cover.ref}
              onLoad={cover.onLoad}
              onError={cover.onError}
            />
            <Image
              src={activePhoto}
              alt={title}
              width={1200}
              height={900}
              unoptimized
              sizes="520px"
              className={styles.heroImage}
              style={{ width: "auto", height: "100%", aspectRatio: "auto" }}
              onError={cover.onError}
            />
          </>
        ) : null}

        {canBrowse ? (
          <>
            <button
              type="button"
              className={`${styles.heroArrow} ${styles.heroArrowPrevious}`}
              aria-label={labels.previousPhoto}
              onClick={showPrevious}
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              className={`${styles.heroArrow} ${styles.heroArrowNext}`}
              aria-label={labels.nextPhoto}
              onClick={showNext}
            >
              <Chevron direction="right" />
            </button>
          </>
        ) : null}
      </div>

      {photos.length > 1 ? (
        <div className={styles.thumbnails}>
          {photos.map((photo, index) => (
            <GalleryThumbnail
              key={photo}
              photo={photo}
              index={index}
              active={index === safeIndex}
              onSelect={setActiveIndex}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
};

export default BuildGallery;
