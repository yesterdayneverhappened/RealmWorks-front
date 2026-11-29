"use client";

import { useState } from "react";
import {
  buildDetailsLabels,
  type GallerySlideTone,
} from "../../constants/buildDetailsLabels";
import styles from "./BuildGallery.module.scss";

const toneClass: Record<GallerySlideTone, string> = {
  sky: styles.toneSky,
  sakura: styles.toneSakura,
  sunset: styles.toneSunset,
  meadow: styles.toneMeadow,
  dusk: styles.toneDusk,
};

const BuildGallery = () => {
  const slides = buildDetailsLabels.gallery;
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex];

  return (
    <section
      className={styles.gallery}
      aria-label={buildDetailsLabels.galleryAriaLabel}
    >
      <div className={`${styles.hero} ${toneClass[activeSlide.tone]}`}>
        <span className={styles.heroLabel}>{activeSlide.label}</span>
      </div>

      <div className={styles.thumbnails}>
        {slides.map((slide, index) => {
          const isActive = index === activeIndex;

          return (
            <button
              key={slide.label}
              type="button"
              className={`${styles.thumbnail} ${toneClass[slide.tone]} ${
                isActive ? styles.thumbnailActive : ""
              }`}
              aria-label={`${buildDetailsLabels.galleryThumbnailAriaLabel}: ${slide.label}`}
              aria-pressed={isActive}
              onClick={() => setActiveIndex(index)}
            />
          );
        })}
      </div>
    </section>
  );
};

export default BuildGallery;
