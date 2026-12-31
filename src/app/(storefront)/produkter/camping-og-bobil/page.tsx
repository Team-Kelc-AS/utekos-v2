import {
  getCategoryMetadata,
  type CategoryPageProps,
} from "@/components/catalog/CategoryPage";
import { CampingPage } from "@/components/catalog/CampingPage";
import { absoluteUrl } from "@/lib/seo/site";

// Wait for pagination validation/redirects before committing the response.
export const instant = false;
export function generateMetadata({ searchParams }: CategoryPageProps) {
  return getCategoryMetadata("camping-og-bobil", searchParams, {
    url: absoluteUrl("/images/kategorier/camping-og-bobil/camping-og-bobil_1600x900.webp"),
    width: 1600,
    height: 900,
    type: "image/webp",
    alt: "To personer ved en bålpanne mellom en bobil og et telt, med stille vann og bratte fjell i bakgrunnen.",
  });
}
export default function Page({ searchParams }: CategoryPageProps) {
  return <CampingPage searchParams={searchParams} />;
}
