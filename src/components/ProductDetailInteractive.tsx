"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/lib/types";
import ProductGallery from "@/components/ProductGallery";
import ProductPurchasePanel from "@/components/ProductPurchasePanel";

const colorTokens = (color?: string) => {
  if (!color) return [];
  return color
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .map((token) => token.trim())
    .filter((token) => token.length >= 3);
};

const filterImagesForColor = (images: string[], color?: string) => {
  const tokens = colorTokens(color);
  if (tokens.length === 0) return images;
  const filtered = images.filter((image) => {
    const lowerImage = image.toLowerCase();
    return tokens.some((token) => lowerImage.includes(token));
  });
  return filtered.length > 0 ? filtered : images;
};

const findImageForColor = (images: string[], color?: string) => {
  if (!color) return null;
  const token = color.toLowerCase().trim();
  return (
    images.find((image) => image.toLowerCase().includes(token)) ||
    images[0] ||
    null
  );
};

export default function ProductDetailInteractive({ product }: { product: Product }) {
  const [selectedColor, setSelectedColor] = useState<string | null>(
    product.colorOptions?.[0] || null
  );

  const visibleImages = useMemo(
    () => filterImagesForColor(product.images || [], selectedColor || undefined),
    [product.images, selectedColor]
  );

  const preferredImage = useMemo(
    () => findImageForColor(visibleImages, selectedColor || undefined),
    [visibleImages, selectedColor]
  );

  return (
    <>
      <ProductGallery
        images={visibleImages}
        name={product.name}
        preferredImage={preferredImage}
      />
      <ProductPurchasePanel
        product={product}
        selectedColor={selectedColor}
        onColorSelect={(color) => setSelectedColor(color)}
      />
    </>
  );
}
