"use client";

import type { ReactNode } from "react";
import { goToPurchase, selectModel } from "./selection";

/** A link to the purchase module that also selects the model there. */
export function ChooseGiftButton({
  handle,
  className,
  children,
  trackingId,
}: {
  handle: string;
  className?: string;
  children: ReactNode;
  trackingId: string;
}) {
  return (
    <a
      href="#kjop"
      className={className}
      data-tracking-cta={trackingId}
      data-tracking-destination="/kampanje/julegaver"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        selectModel(handle);
        // Let the module render the chosen model before moving focus into it.
        requestAnimationFrame(() => goToPurchase("size"));
      }}
    >
      {children}
    </a>
  );
}
