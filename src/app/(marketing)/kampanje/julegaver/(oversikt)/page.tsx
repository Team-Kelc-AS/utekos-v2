import { Suspense } from "react";
import type { Metadata } from "next";
import { googleSansFlex } from "@/lib/fonts";
import { absoluteUrl } from "@/lib/seo/site";
import { buildWebsiteSocialMetadata } from "@/lib/seo/siteMetadata";
import { CAMPAIGN_DESCRIPTION, ChristmasCampaignJsonLd } from "./ChristmasCampaignJsonLd";
import { Assurance, OfferReviews, SizeGuideButtons } from "./_components/Assurance";
import { GiftChooser } from "./_components/GiftChooser";
import { GiftHero, HeroTag } from "./_components/GiftHero";
import { Moments } from "./_components/Moments";
import { getCampaignOffers } from "./_components/offers";
import { Purchase } from "./_components/Purchase";
import { TechDownModes } from "./_components/TechDownModes";
import styles from "./_components/campaign.module.css";

const SHARE_TITLE = "Gaven som blir med ut | Julegaver fra Utekos";

export const metadata: Metadata = {
  title: "Julegaver – gaven som blir med ut",
  description: CAMPAIGN_DESCRIPTION,
  alternates: { canonical: "/kampanje/julegaver" },
  ...buildWebsiteSocialMetadata(SHARE_TITLE, CAMPAIGN_DESCRIPTION, absoluteUrl("/kampanje/julegaver"), {
    url: absoluteUrl("/images/campaigns/julegaver/2026/og-julegaver-1200x630.jpg"),
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: "Utekos TechDown™ i Havdyp ved siden av teksten «Gaven som blir med ut».",
  }),
};

/*
 * Chapters: 01 Gaven, 02 Gavevalget, 03 Funksjonen, 04 Øyeblikket,
 * 05 Tryggheten, 06 Kjøpet. Product data comes from cached Storefront records
 * (cacheLife "minutes", tags shopify:product:<handle>), so it normally joins
 * the static shell; each data-dependent chapter still has its own boundary so
 * the hero and the static chapters never wait for Shopify.
 */
async function LiveHeroTag() {
  const offers = await getCampaignOffers();
  return <HeroTag techdown={offers?.find((offer) => offer.handle === "utekos-techdown")} />;
}

async function ChooserSection() {
  return <GiftChooser offers={await getCampaignOffers()} />;
}

async function LiveSizeGuides() {
  return <SizeGuideButtons offers={await getCampaignOffers()} />;
}

async function LiveReviews() {
  return <OfferReviews offers={await getCampaignOffers()} />;
}

async function PurchaseSection() {
  return <Purchase offers={await getCampaignOffers()} />;
}

async function StructuredData() {
  return <ChristmasCampaignJsonLd offers={await getCampaignOffers()} />;
}

export default function ChristmasCampaignPage() {
  return (
    <main
      className={`${googleSansFlex.variable} ${styles.page}`}
      data-tracking-route="/kampanje/julegaver"
    >
      <GiftHero
        tag={
          <Suspense fallback={null}>
            <LiveHeroTag />
          </Suspense>
        }
      />
      {/* Anchors stay outside data boundaries so in-page links always resolve. */}
      <div id="gavevalget" className={styles.anchor}>
        <Suspense fallback={<div className={styles.placeholder} />}>
          <ChooserSection />
        </Suspense>
      </div>
      <TechDownModes />
      <Moments />
      <Assurance
        guides={
          <Suspense fallback={null}>
            <LiveSizeGuides />
          </Suspense>
        }
        reviews={
          <Suspense fallback={null}>
            <LiveReviews />
          </Suspense>
        }
      />
      <div id="kjop" className={styles.anchor} data-journey-section="purchase">
        <Suspense fallback={<div className={styles.placeholder} />}>
          <PurchaseSection />
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <StructuredData />
      </Suspense>
    </main>
  );
}
