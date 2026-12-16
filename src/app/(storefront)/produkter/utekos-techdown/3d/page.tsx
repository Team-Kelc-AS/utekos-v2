import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Columns4, Download, ExternalLink } from "lucide-react";
import { techDownModelPath } from "@/lib/products/techDownModel";
import { TECHDOWN_MODEL } from "@/components/frontpage/techdown-model-config";
import { TechDownStudio } from "./TechDownStudio";
import styles from "./studio.module.css";

export const metadata: Metadata = {
  title: "Se Utekos TechDown i 3D",
  description:
    "Utforsk TechDown i full lengde, oppjustert og som parkas. Se detaljene før du velger størrelse.",
  alternates: { canonical: "/produkter/utekos-techdown/3d" },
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
