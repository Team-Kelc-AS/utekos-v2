import { Suspense } from "react";
import type { Metadata } from "next";
import { buildHomeMetadata, homePage } from "@/lib/seo/siteMetadata";
import { buildLandingPageJsonLd } from "@/lib/seo/JSON-LD/buildLandingPageJsonLd";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";
import { HeroSection } from "@/components/frontpage/HeroSection";
import { HomeVideo } from "@/components/frontpage/HomeVideo";
import { HomeProducts, HomeProductsLoading } from "@/components/frontpage/HomeProducts";
import { SectionSocialProof } from "@/components/frontpage/SectionSocialProof";
import { TrustSection } from "@/components/frontpage/TrustSection";
import { PromiseSection } from "@/components/frontpage/PromiseSection";
import { IntersportSection } from "@/components/frontpage/IntersportSection";

export const metadata: Metadata = buildHomeMetadata();
// Keep the hero and metadata static while stock is resolved inside Suspense.
export const ensureStatic = "shell";

export default function Home() {
  return (
    <main className="flex-1" data-homepage>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildLandingPageJsonLd(homePage)) }} />
      <HeroSection />
      <Suspense fallback={<HomeProductsLoading />}>
        <HomeProducts />
      </Suspense>
      <HomeVideo />
      <TrustSection />
      <PromiseSection />
      <IntersportSection />
      <SectionSocialProof />
    </main>
  );
}
