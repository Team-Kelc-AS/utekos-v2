"use client";

import dynamic from "next/dynamic";
import { useSelectedLayoutSegment } from "next/navigation";
import type { ReactNode } from "react";

const HomeLinks = dynamic(() => import("./HomeLinks"));

export function ExploreLinks({ children }: { children: ReactNode }) {
  // The footer lives in the root layout. Only the homepage has no child segment.
  return useSelectedLayoutSegment() === null ? <HomeLinks /> : children;
}
