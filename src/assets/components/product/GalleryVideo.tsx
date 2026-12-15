"use client";

import type { ReactNode } from "react";
import { ProductCardVideo } from "@/components/ProductCard/ProductCardVideo";
import { useProductSelection } from "./ProductSelection";

export function GalleryVideo({ children, mobilePoster }: { children: ReactNode; mobilePoster: string }) {
  const { model, variant } = useProductSelection();
  const { video } = variant;
  if (!video) return children;
  const mobile = model.handle === "comfyrobe";
  return (
    <ProductCardVideo
      key={variant.id}
      {...video}
      poster={mobile ? mobilePoster : video.poster}
      label={`${model.title} – ${variant.label}`}
      mobileOnly={mobile}
      desktopOnly={!mobile}
    >
      {children}
    </ProductCardVideo>
  );
}
