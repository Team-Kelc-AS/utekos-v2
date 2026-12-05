import "./christmas.css";
import { ShieldCheck } from "lucide-react";
import { LocationIcon, PaymentOutlineIcon } from "@/components/utekos-icons";

import { ChristmasGiftCards } from "./ChristmasGiftCards";
import Link from "next/link";
import { christmasReturnPolicy } from "@/lib/commerce/returnPolicy";
import { TechDownVariants } from "./TechDownVariants";
import { Hero } from "../components/Hero";
import { TechDownForms } from "./TechDownForms";
import type { Metadata } from "next";
import { siteSocialImage } from "@/lib/seo/siteIdentity";

export const metadata: Metadata = {
  title: "Julegavetips",
  description:
    "Finn Utekos TechDown™ i riktig størrelse til jul. Mer tid til å returnere julegaven.",
  openGraph: {
    title: "Gi bort funksjonell varme | Julegavetips fra Utekos",
    description:
      "Den perfekte gaven til livsnyteren som har alt. Velg TechDown eller et gavekort fra Utekos.",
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
    <div className="christmas-campaign">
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

            <div className="flex flex-col items-center gap-3">
              <div className="christmas-service-icon flex size-12 items-center justify-center rounded-full">
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <h3 className="font-sans font-semibold text-foreground">
                  Mer tid til å returnere
                </h3>
                <p className="text-sm text-muted-foreground">
                  Ved kjøp 24. november–24. desember har du {christmasReturnPolicy.days} dager fra du får varen til å melde retur.{" "}
                  <Link href="/frakt-og-retur" className="underline underline-offset-2">Se returvilkår</Link>.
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

      <TechDownForms />
      <ChristmasGiftCards />
    </div>
  );
}
