"use client";

import Image from "next/image";
import { useMemo, useState } from "react";

type ProductGalleryProps = {
  images: string[];
  name: string;
  preferredImage?: string | null;
};

export default function ProductGallery({
  images,
  name,
  preferredImage,
}: ProductGalleryProps) {
  const galleryImages = useMemo(
    () => (images && images.length > 0 ? images : ["/placeholder.svg"]),
    [images]
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const activeImage = useMemo(() => {
    if (selectedImage && galleryImages.includes(selectedImage)) return selectedImage;
    if (preferredImage && galleryImages.includes(preferredImage)) return preferredImage;
    return galleryImages[0];
  }, [galleryImages, preferredImage, selectedImage]);
  const activeIndex = Math.max(0, galleryImages.findIndex((image) => image === activeImage));

  return (
    <div className="grid gap-4 lg:grid-cols-[96px_1fr]">
      <div className="flex gap-3 lg:flex-col">
        {galleryImages.map((image, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelectedImage(image)}
              className={`rounded-2xl border bg-white p-2 shadow-sm transition ${
                isActive
                  ? "border-primary/60 ring-2 ring-primary/20"
                  : "border-slate-200"
              }`}
              aria-label={`View ${name} thumbnail ${index + 1}`}
            >
              <div className="relative aspect-square w-20 overflow-hidden rounded-xl bg-slate-50">
                <Image
                  src={image}
                  alt={`${name} thumbnail ${index + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="rounded-[32px] border border-slate-200 bg-white p-7 shadow-[var(--shadow-soft)]">
        <div className="group relative aspect-square w-full overflow-hidden rounded-[28px] bg-gradient-to-br from-slate-50 to-slate-100">
          <Image
            src={activeImage}
            alt={name}
            fill
            priority
            sizes="(min-width: 1024px) 560px, (min-width: 640px) 70vw, 90vw"
            className="object-contain transition duration-500 group-hover:scale-110"
          />
        </div>
      </div>
    </div>
  );
}
