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
    url: absoluteUrl("/images/kategorier/camping-og-bobil/camping-og-bobil-og-v1.jpg"),
    width: 1200,
    height: 630,
    type: "image/jpeg",
    alt: "To personer ved en tent bålpanne mellom en bobil og et telt ved fjorden.",
  });
}
export default function Page({ searchParams }: CategoryPageProps) {
  return <CampingPage searchParams={searchParams} />;
}
