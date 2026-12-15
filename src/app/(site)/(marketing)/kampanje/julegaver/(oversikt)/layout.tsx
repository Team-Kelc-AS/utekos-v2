import type { ReactNode } from "react";
import { ChristmasCampaignJsonLd } from "./ChristmasCampaignJsonLd";

export default function ChristmasCampaignLayout({ children }: { children: ReactNode }) {
  return <><ChristmasCampaignJsonLd />{children}</>;
}
