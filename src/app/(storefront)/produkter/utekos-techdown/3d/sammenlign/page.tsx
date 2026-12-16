import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Comparison } from "./Comparison";

export const metadata: Metadata = {
  title: "Sammenlign fire lengder av Utekos TechDown i 3D",
  description: "Se TechDown som jakke, parkas, oppjustert og i full lengde. Roter alle fire sammen eller se én lengde om gangen.",
  alternates: { canonical: "/produkter/utekos-techdown/3d/sammenlign" },
};

export default function CompareTechDownPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <main>
      <Comparison />
    </main>
  );
}
