import type { Metadata } from "next";
import Link from "next/link";
import { techDownModelPath } from "@/lib/products/techDownModel";
import commerce from "@/components/commerce/commerce.module.css";

export const metadata: Metadata = {
  title: "Se Utekos TechDown i 3D",
  description: "Utforsk TechDown i full lengde, oppjustert og som parkas. Se detaljene før du velger størrelse.",
  alternates: { canonical: "/produkter/utekos-techdown/3d" },
};

export default function TechDown3DPage() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-10">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">Se TechDown i 3D</h1>
          <p className="mt-2">Se full lengde når du sitter, og hvordan du fester opp plagget før du går.</p>
        </div>
        <Link className={commerce.primary} href="/produkter/utekos-techdown">
          Velg størrelse og kjøp
        </Link>
      </header>
      <iframe
        className="block h-[75svh] min-h-96 w-full rounded-lg border-0"
        src="https://blender.utekos.no/"
        title="Interaktiv 3D-modell av Utekos TechDown"
        allowFullScreen
      />
      <a className="mr-6 inline-block underline" href={techDownModelPath} download>Last ned 3D-modellen (GLB, størrelse Liten)</a>
      <a className="mt-3 inline-block underline" href="https://blender.utekos.no/">Åpne 3D-visningen direkte</a>
    </section>
  );
}
