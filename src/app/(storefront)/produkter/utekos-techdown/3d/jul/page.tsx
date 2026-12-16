import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Comparison } from "../sammenlign/Comparison";

export const metadata: Metadata = {
  title: "TechDown i julestuen | Fire lengder i 3D",
  description: "Se Utekos TechDown som jakke, parkas, oppjustert og i full lengde. Sammenlign alle fire eller roter ett plagg om gangen.",
  alternates: { canonical: "/produkter/utekos-techdown/3d/jul" },
};

export default function ChristmasStudioPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <main>
      <Comparison setting="jul" framing="close" />
    </main>
  );
}
