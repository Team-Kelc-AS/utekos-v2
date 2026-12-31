import "./globals.css";

import Footer from "@/components/Footer";
import { GoogleMerchantWidget } from "@/components/GoogleMerchantWidget";
import Header from "@/components/header/Header";
import { MobileTabBar } from "@/components/header/MobileTabBar";
import type { Metadata } from "next";
import { StapeScripts } from "@/lib/tracking/StapeScripts";
import { Suspense } from "react";
import { Telemetry } from "@/lib/tracking/Telemetry";
import { Tracking } from "@/lib/tracking/Tracking";
import { buildRootMetadata } from "@/lib/seo/siteMetadata";
import { buildSiteJsonLd } from "@/lib/seo/JSON-LD/buildSiteJsonLd";
import { googleSansFlex } from "@/lib/fonts";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";

export const metadata: Metadata = buildRootMetadata();

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="nb"
      className={`${googleSansFlex.variable} h-full antialiased`}
    >
      <head>
        <script
          id="site-jsonld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildSiteJsonLd()) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <StapeScripts />
        <Suspense fallback={null}><Tracking /><Telemetry /></Suspense>
        <Header />
        {children}
        <Footer />
        <MobileTabBar />
        <GoogleMerchantWidget />
      </body>
    </html>
  );
}
