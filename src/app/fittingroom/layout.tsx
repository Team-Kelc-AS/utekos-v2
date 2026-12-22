import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { absolute: "Utekos Fittingroom · Utekos TechDown™" },
  description:
    "Prøv Utekos TechDown™ i 3D. Tilpass figuren til målene dine, sammenlign størrelser og se plagget i lang, oppjustert, parkas og jakke.",
  referrer: "no-referrer",
};

export default function FittingRoomLayout({ children }: { children: ReactNode }) {
  return children;
}
