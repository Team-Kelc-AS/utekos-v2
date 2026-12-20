import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Columns4, Download, ExternalLink } from "lucide-react";
import { techDownHero, techDownModelPath } from "@/lib/products/techDownModel";
import { TECHDOWN_MODEL } from "@/components/frontpage/techdown-model-config";
import { TechDownStudio } from "./TechDownStudio";
import styles from "./studio.module.css";

const techDown3dImage = {
  url: `https://utekos.no${techDownHero.src}`,
  width: techDownHero.width,
  height: techDownHero.height,
  alt: "Utekos TechDown™ Havdyp i 3D-visning",
};

export const metadata: Metadata = {
  title: "Se Utekos TechDown i 3D",
  description:
    "Utforsk TechDown i full lengde, oppjustert og som parkas. Se detaljene før du velger størrelse.",
  alternates: { canonical: "/produkter/utekos-techdown/3d" },
  openGraph: {
    type: "website",
    siteName: "Utekos",
    locale: "nb_NO",
    url: "https://utekos.no/produkter/utekos-techdown/3d",
    title: "Se Utekos TechDown i 3D",
    description:
      "Utforsk TechDown i full lengde, oppjustert og som parkas. Se detaljene før du velger størrelse.",
    images: [techDown3dImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Se Utekos TechDown i 3D",
    description:
      "Utforsk TechDown i full lengde, oppjustert og som parkas. Se detaljene før du velger størrelse.",
    images: [{ url: techDown3dImage.url, alt: techDown3dImage.alt }],
  },
};

export default function TechDown3DPage() {
  return (
    <main className={styles.page}>
      <div className={styles.layout}>
        <header className={styles.intro}>
          <h1>
            TechDown™ <span>3D</span>
          </h1>
          <p>Utforsk plagget fra alle vinkler.</p>
        </header>
        <TechDownStudio />
        <Link className={styles.buy} href="/produkter/utekos-techdown" prefetch={false}>
          Velg størrelse og kjøp <ArrowRight aria-hidden />
        </Link>
      </div>
      <div className={styles.links}>
        {process.env.VERCEL_ENV === "preview" && (
          <Link href="/produkter/utekos-techdown/3d/sammenlign" prefetch={false}>
            <Columns4 size={17} aria-hidden />
            Sammenlign alle fire lengder
          </Link>
        )}
        <a href={techDownModelPath} download>
          <Download size={17} aria-hidden />
          Last ned 3D-modellen (GLB, Liten)
        </a>
        <a href={TECHDOWN_MODEL.fullViewerUrl}>
          <ExternalLink size={17} aria-hidden />
          Åpne i Blender-visningen
        </a>
      </div>
    </main>
  );
}
