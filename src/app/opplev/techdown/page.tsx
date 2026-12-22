import type { Metadata } from "next";
import { TechDownStory } from "./TechDownStory";

export const metadata: Metadata = {
  title: "Opplev Utekos TechDown™",
  description:
    "Se hvordan TechDown går fra full lengde til parkas. Utforsk plagget i 3D og finn din størrelse.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/produkter/utekos-techdown" },
};

export default function Page() {
  return <TechDownStory />;
}
