import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Comparison } from "../../sammenlign/Comparison";

export const metadata: Metadata = {
  title: "TechDown i julestuen | Opprinnelig utsnitt",
  alternates: { canonical: "/produkter/utekos-techdown/3d/jul" },
  robots: { index: false },
};

export default function OriginalChristmasStudioPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return (
    <main>
      <Comparison setting="jul" />
    </main>
  );
}
