import "./christmas.css";
import { Calendar, Gift, ShieldCheck } from "lucide-react";
import { LocationIcon, PaymentOutlineIcon } from "@/components/utekos-icons";

import { TechDownVariants } from "./TechDownVariants";
import { Hero } from "../components/Hero";
import Link from "next/link";
import type { Metadata } from "next";
import { siteSocialImage } from "@/lib/seo/siteIdentity";

export const metadata: Metadata = {
  title: "Julegavetips",
  description:
    "Finn Utekos TechDown™ i riktig størrelse til jul. Utvidet bytterett og rask levering.",
  openGraph: {
    title: "Gi bort funksjonell varme | Julegavetips fra Utekos",
    description:
      "Den perfekte gaven til livsnyteren som har alt. Sikre deg høstens store trend med utvidet bytterett frem til 15. januar.",
    url: "https://utekos.no/kampanje/julegaver",
    siteName: "Utekos",
    locale: "nb_NO",
    type: "website",
    images: [siteSocialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Julegavetips | Utekos",
    description:
      "Finn Utekos TechDown™ i riktig størrelse til jul.",
    images: [siteSocialImage],
  },
};
export default function ChristmasCampaign() {
  // Activity keeps inactive pages mounted; only theme the header for a visible page.
  return (
    <div className="christmas-campaign pb-20">
      <Hero />
      <article className="border-y border-border bg-card py-8 text-card-foreground">
        <div className="container mx-auto px-4">
          <div className="grid gap-8 text-center sm:grid-cols-3">
            <div className="flex flex-col items-center gap-3">
              <div className="christmas-service-icon flex size-12 items-center justify-center rounded-full">
                <LocationIcon
                  tone="light"
                  className="size-6"
                />{" "}
              </div>
              <div>
                <h3 className="font-sans font-semibold text-foreground">
                  Sendes samme dag
                </h3>
                <p className="text-sm text-muted-foreground">
                  Bestill før 17. des – vi garanterer levering til jul!
                </p>
              </div>
            </div>

            {/* 2. Bytterett (Beholdes) */}
            <div className="flex flex-col items-center gap-3">
              <div className="christmas-service-icon flex size-12 items-center justify-center rounded-full">
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <h3 className="font-sans font-semibold text-foreground">
                  Utvidet bytterett
                </h3>
                <p className="text-sm text-muted-foreground">
                  Bytt gaver frem til 15. januar.
                </p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3">
              <div className="christmas-service-icon flex size-12 items-center justify-center rounded-full">
                <PaymentOutlineIcon
                  tone="light"
                  className="size-6"
                />
              </div>
              <div>
                <h3 className="font-sans font-semibold text-foreground">
                  Sikker betaling
                </h3>
                <p className="text-sm text-muted-foreground">
                  Betal trygt med Vipps eller Klarna.
                </p>
              </div>
            </div>
          </div>
        </div>
      </article>

      <article id="bestselgere" className="christmas-carousel-section py-16 md:py-20">
        <div className="container mx-auto px-4">
          <TechDownVariants />
        </div>
      </article>

      <article className="container mx-auto mt-24 mb-6 px-4">
        <div className="mb-12 text-center">
          <h2 className="font-google-sans text-3xl font-extrabold">
            Bor du i Bergen?
          </h2>
          <Link
            href="/kampanje/julegaver/lokal-levering"
            className="mt-6 block w-full rounded-lg christmas-action py-3 text-center font-sans font-semibold text-primary-foreground transition-colors"
          >
            Trykk for å se eksklusivt lokal-tilbud!
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          <Link
            href="/produkter"
            className="group hover:bg-muted flex flex-col items-center rounded-xl bg-card p-8 text-center text-card-foreground transition-colors"
          >
            <div className="mb-4 rounded-full bg-background p-4 transition-transform group-hover:scale-110">
              <Gift className="size-8 text-primary" />
            </div>
            <h3 className="font-sans font-semibold text-lg">
              Hele kolleksjonen
            </h3>
            <p className="text-sm text-muted-foreground">
              Utforsk alle våre produkter
            </p>
          </Link>

          <Link
            href="/handlehjelp/funksjonalitet"
            className="group hover:bg-muted flex flex-col items-center rounded-xl bg-card p-8 text-center text-card-foreground transition-colors"
          >
            <div className="mb-4 rounded-full bg-background p-4 transition-transform group-hover:scale-110">
              <ShieldCheck className="size-8 text-secondary-foreground" />
            </div>
            <h3 className="font-sans font-semibold text-lg">Lær mer</h3>
            <p className="text-sm text-muted-foreground">
              Lær mer om funksjonaliteten.
            </p>
          </Link>

          <Link
            href="/handlehjelp/storrelsesguide"
            className="group hover:bg-muted flex flex-col items-center rounded-xl bg-card p-8 text-center text-card-foreground transition-colors"
          >
            <div className="mb-4 rounded-full bg-background p-4 transition-transform group-hover:scale-110">
              <Calendar className="size-8 text-primary" />
            </div>
            <h3 className="font-sans font-semibold text-lg">
              Usikker på størrelse?
            </h3>
            <p className="text-sm text-muted-foreground">
              Se vår størrelsesguide og tips.
            </p>
          </Link>
        </div>
      </article>
    </div>
  );
}
