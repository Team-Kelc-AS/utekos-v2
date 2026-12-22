"use client";

import { type ReactNode, useRef, useState } from "react";

import { Button } from "./button";
import type { ProductSizeGuideContent } from "@/lib/products/getProductSizeGuideContent";
import { Ruler } from "lucide-react";
import SizeGuideDialogContent from "./SizeGuideDialogContent";

type Props = {
  content: ProductSizeGuideContent;
  triggerClassName?: string;
  children?: ReactNode;
  trackingData: Record<string, string>;
};
export function OsCaravanSizeGuideDialog({
  content,
  triggerClassName,
  children,
  trackingData,
}: Props) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        size="lg"
        variant={children ? "ghost" : "commerce-primary"}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        data-track="OsCaravanSizeGuideOpen"
        data-track-data={JSON.stringify(trackingData)}
        className={triggerClassName}
      >
        {children ?? (
          <>
            <span className="truncate">Størrelsesguide</span>
            <Ruler className="size-4.5" aria-hidden />
          </>
        )}
      </Button>
      <SizeGuideDialogContent
        content={content}
        open={open}
        onOpenChange={setOpen}
        triggerRef={triggerRef}
      />
    </>
  );
}
