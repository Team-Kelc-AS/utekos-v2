import "server-only";

import RouteJsonLd from "@/components/RouteJsonLd";
import { getJudgeMeReviews } from "@/lib/products/judgeme";
import { buildProductPageJsonLd, serializeProductJsonLd } from "@/lib/seo/JSON-LD/buildProductJsonLd";
import { productPath } from "@/lib/seo/site";
import type { ShopifyProduct } from "@/lib/shopify/getProduct";

export default function ProductJsonLD({ product }: { product: ShopifyProduct }) {
  const reviews = getJudgeMeReviews(product.id);
  const data = buildProductPageJsonLd(product, reviews);
  if (!data) return null;

  return (
    <RouteJsonLd
      id="product-jsonld"
      path={productPath(product.handle)}
      json={serializeProductJsonLd(data)}
    />
  );
}
