"use client";

import { useState } from "react";
import styles from "./PostGallery.module.css";

interface PostGalleryProps {
  imageUrls: string[];
  title: string;
}

export function PostGallery({ imageUrls, title }: PostGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className={styles.gallery}>
      <div className={styles.main}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrls[activeIndex]} alt={title} className={styles.image} />
      </div>
      {imageUrls.length > 1 && (
        <div className={styles.thumbs}>
          {imageUrls.map((url, index) => (
            <button
              key={url}
              type="button"
              className={`${styles.thumb} ${index === activeIndex ? styles.thumbActive : ""}`}
              onClick={() => setActiveIndex(index)}
              aria-label={`Ver foto ${index + 1} de ${imageUrls.length}`}
              aria-pressed={index === activeIndex}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className={styles.thumbImage} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
