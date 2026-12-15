"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { selectionKey } from "@/lib/tracking/selection-key";
import type { buildProductSelection } from "./SelectedProduct";

type Model = ReturnType<typeof buildProductSelection>;
type Selection = {
  model: Model;
  variant: Model["choices"][number];
  selection: string;
};

const SelectionContext = createContext<Selection | null>(null);

export function useProductSelection() {
  const value = useContext(SelectionContext);
  if (!value) throw new Error("Missing product selection");
  return value;
}

// The URL is the single source of truth. Next updates useSearchParams in a
// transition. Notify the purchase controls synchronously on the same click.
const changes = new EventTarget();
function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  changes.addEventListener("change", update);
  return () => {
    window.removeEventListener("popstate", update);
    changes.removeEventListener("change", update);
  };
}

function currentSelection() {
  return selectionKey(new URLSearchParams(window.location.search));
}

export function selectVariant(href: string) {
  window.history.pushState(null, "", href);
  changes.dispatchEvent(new Event("change"));
}

export function ProductSelection({ model, children, className }: {
  model: Model;
  children: ReactNode;
  className: string;
}) {
  const current = useSyncExternalStore(subscribe, currentSelection, () => model.initialSelection);
  // The entry URL can be partial or use an alias. Only switch away from the
  // server selection for links that belong to this product, including on Back.
  const match = current !== model.initialSelection
    ? model.choices.find((choice) => choice.selection === current)
    : undefined;
  const variant = match ?? model.choices.find((choice) => choice.id === model.initialId);
  if (!variant) throw new Error("Missing product variant");
  const selection = match ? current : model.initialSelection;

  return (
    <SelectionContext value={{ model, variant, selection }}>
      <div className={className} data-product-theme={variant.theme}>
        {children}
      </div>
    </SelectionContext>
  );
}
