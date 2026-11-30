"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { christmasReturnPolicy } from "@/lib/commerce/returnPolicy";

// The prerendered shell can outlive the purchase window; the visitor's clock
// removes the extended-return claim once the documented period has ended.
const endsAt = Date.parse(`${christmasReturnPolicy.endDate}T23:59:59+01:00`);
const startsAt = Date.parse(`${christmasReturnPolicy.startDate}T00:00:00+01:00`);
const noop = () => () => {};

export function useChristmasReturnWindow() {
  return useSyncExternalStore(
    noop,
    () => Date.now() >= startsAt && Date.now() <= endsAt,
    () => true,
  );
}

export function ChristmasReturnWindow({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return useChristmasReturnWindow() ? children : fallback;
}
