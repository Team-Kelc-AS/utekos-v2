import "./christmas.css";

import CampaignReviews from "./CampaignReviews";
import { ChristmasGiftCards } from "./ChristmasGiftCards";
import { TechDownPurchase } from "./TechDownPurchase";
import { Hero } from "../components/Hero";
import { ChristmasCampaignBreadcrumbs } from "../components/ChristmasCampaignBreadcrumbs";
import { TechDownForms } from "./TechDownForms";
import { TechDownModelSection } from "@/components/frontpage/TechDownModelSection";
import type { Metadata } from "next";
import { siteSocialImage } from "@/lib/seo/siteIdentity";

export const metadata: Metadata = {
  title: "Julegavetips",
  description:
    "Finn Utekos TechDown™ i riktig størrelse til jul. Mer tid til å returnere julegaven.",
  alternates: { canonical: "/kampanje/julegaver" },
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
  // data-tracking-route aktiverer de eksisterende reise- og listehendelsene bare på denne ruten.
  return (
    <div className="christmas-campaign" data-tracking-route="/kampanje/julegaver">
      <Hero />
      <TechDownPurchase />
      <CampaignReviews />
      {/* Vurderingen står i kjøpsseksjonen med tall fra Judge.me, så 3D-seksjonen viser ingen egen. */}
      <TechDownModelSection reviewsHref={null} showRating={false} showTerms={false} />
      <TechDownForms />
      <ChristmasGiftCards />
      <ChristmasCampaignBreadcrumbs currentLabel="Julegaver" />
    </div>
  );
}
