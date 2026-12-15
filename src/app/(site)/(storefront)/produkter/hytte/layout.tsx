import RouteJsonLd from "@/components/RouteJsonLd";
import { listingPath } from "@/lib/catalog/categories";
import { getHytteCards } from "@/components/catalog/getHytteCards";
import { buildHytteJsonLd } from "@/lib/seo/JSON-LD/buildHytteJsonLd";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";
import { getProductListing } from "@/lib/shopify/getProductListing";

export default async function HytteLayout({ children }: LayoutProps<"/produkter/hytte">) {
  // The curated selection fits on one page. The page validates query parameters.
  const { products } = await getProductListing("hytte", 1);
  const cards = await getHytteCards(products);
  const items = cards.map(({ product, variant }) => ({
    handle: product.handle,
    title: product.title,
    displayName: `${product.title} – ${variant.selectedOptions
      .filter(({ name }) => name !== "Kjønn" && name !== "Gender")
      .map(({ value }) => value)
      .join(" / ")}`,
  }));

  return (
    <>
      <RouteJsonLd path={listingPath("hytte")} json={serializeJsonLd(buildHytteJsonLd(items, 1))} />
      {children}
    </>
  );
}
