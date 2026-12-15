import "server-only";
import { Suspense, type ReactNode } from "react";
import { productCommerce } from "@/lib/shopify/commerce";
import { SITE_ORIGIN } from "@/lib/seo/site";
import { selectionKey } from "@/lib/tracking/selection-key";
import Link from "next/link";
import type { ProductVariant, ShopifyProduct } from "@/lib/shopify/product-types";
import { productTitle } from "@/lib/catalog/productTitle";
import { productGallery } from "@/lib/products/gallery";
import { productVariantVideo } from "@/lib/products/variantVideos";
import { formatMoney } from "@/lib/products/money";
import { productAvailability } from "@/lib/products/availability";
import {
  optionParam,
  publicVariants,
  variantHref,
  variantOptions,
  variantQuerySuffix,
  type ProductSearchParams,
} from "@/lib/products/variants";
import { giftCardValueLabel, isGiftCardProduct } from "@/lib/products/giftCard";
import { ProductReviews, StoreReviewSummary } from "./ProductReviews";
import { ProductDescription } from "./ProductDescription";
import { ProductGallery } from "./ProductGallery";
import { ProductPurchase } from "./ProductPurchase";
import { OsCaravanSizeGuideDialog } from "@/components/size-guide/os-caravan/OsCaravanSizeGuideDialog";
import { getProductSizeGuideDialogContent } from "@/lib/products/getProductSizeGuideContent";
import { KlarnaProductPreferences } from "@/components/klarna/KlarnaPreferencesAccess";
import { wishLinksEnabled } from "@/lib/wish/token";
import { CheckMarkIcon } from "@/components/utekos-icons/CheckMarkIcon";
import { TruckOutlineIcon } from "@/components/utekos-icons/TruckOutlineIcon";
import { ReturnsOutlineIcon } from "@/components/utekos-icons/ReturnsOutlineIcon";
import { GiftIcon } from "@/components/utekos-icons/GiftIcon";
import styles from "./product.module.css";
import commerceStyles from "@/components/commerce/commerce.module.css";

function comfyCheckoutSize(size?: string): "xs" | "xl" | null {
  if (size === "XS") return "xs";
  if (size === "XL") return "xl";
  return null;
}

function productTheme(handle: string, color?: string) {
  if (handle === "comfyrobe") return "comfyrobe";
  if (handle === "utekos-techdown") return "maritime-blue";
  if (handle !== "utekos-dun" && handle !== "utekos-mikrofiber") return;
  if (color === "Fjellblå") return "patriot-blue";
  if (color === "Vargnatt") return "vargnatt";
}

// Keep Shopify, pricing, image processing and option matching on the server.
// Only send the fields needed to display and purchase each public variant.
export function buildProductSelection(
  product: ShopifyProduct,
  initial: ProductVariant,
  params: ProductSearchParams,
) {
  const { handle } = product;
  const title = productTitle(product);
  const isGiftCard = isGiftCardProduct(product);
  const variants = publicVariants(product);
  const giftCardLabels = new Map<string, string>();
  if (isGiftCard && product.options.length === 1) {
    for (const item of variants) {
      for (const option of item.selectedOptions) {
        giftCardLabels.set(option.value, giftCardValueLabel(item));
      }
    }
  }
  const labelFor = (value: string) => giftCardLabels.get(value) ?? value;
  const galleries = new Map<string, ReactNode>();
  const choices = variants.map((variant) => {
    const optionValue = (key: string) =>
      variant.selectedOptions.find((o) => optionParam(o.name) === key)?.value;
    const color = optionValue("farge");
    const size = optionValue("storrelse");
    const fullWidth = handle === "comfyrobe" ||
      (handle === "utekos-mikrofiber" && color === "Fjellblå");
    // Most sizes share all their pictures. Serialize each set once, even
    // when the first slide has a different video for each size.
    const images = productGallery(product, variant);
    const galleryKey = JSON.stringify([fullWidth, images]);
    if (!galleries.has(galleryKey)) {
      galleries.set(galleryKey, (
        <ProductGallery
          key={variant.id}
          {...images}
          title={title}
          mobileFullWidth={fullWidth}
          showMobileControls={handle !== "utekos-techdown"}
        />
      ));
    }
    const label = variant.selectedOptions
      .filter((o) => o.value !== "Default Title")
      .map((o) => labelFor(o.value))
      .join(" / ");
    const price = formatMoney(variant.price);
    const compare = variant.compareAtPrice;
    const href = variantHref(handle, variant, variants);
    const checkoutSize = handle === "comfyrobe" && variant.availableForSale
      ? comfyCheckoutSize(size) : null;
    const options = variantOptions(product, variant)
      .filter((o) => o.values.some((v) => v.value !== "Default Title"))
      .map((option) => ({
        name: option.name,
        param: optionParam(option.name),
        values: option.values.map((v) => ({ ...v, value: labelFor(v.value) })),
      }));
    return {
      id: variant.id,
      href,
      selection: selectionKey(new URL(href, SITE_ORIGIN).searchParams),
      theme: productTheme(handle, color),
      gallery: galleries.get(galleryKey),
      fullWidth,
      video: productVariantVideo(handle, variant),
      commerce: JSON.stringify(productCommerce(product, variant)),
      label,
      price,
      summary: isGiftCard && label ? label : [label, price].filter(Boolean).join(" · "),
      compare: compare && compare.currencyCode === variant.price.currencyCode &&
        Number(compare.amount) > Number(variant.price.amount) ? formatMoney(compare) : null,
      available: variant.availableForSale,
      availability: productAvailability(variant),
      express: !isGiftCard && variant.availableForSale &&
        (handle === "comfyrobe" || variant.currentlyNotInStock === false),
      checkoutSize,
      options,
    };
  });
  return {
    handle,
    title,
    productId: product.id,
    isGiftCard,
    canWish: !isGiftCard && wishLinksEnabled(),
    initialId: initial.id,
    initialSelection: selectionKey(params),
    querySuffix: variantQuerySuffix(params),
    choices,
  };
}

export function SelectedProduct({ product }: { product: ShopifyProduct }) {
  const isComfyrobe = product.handle === "comfyrobe";
  const isGiftCard = isGiftCardProduct(product);
  const sizeGuide = (isComfyrobe || product.options.some((o) => optionParam(o.name) === "storrelse")) && (
    <div data-tracking-size-guide className={styles.sizeGuideButton}>
      <OsCaravanSizeGuideDialog
        content={getProductSizeGuideDialogContent(product)}
        trackingData={{ product_handle: product.handle, placement: "product-size-selector" }}
        triggerClassName={commerceStyles.primary}
      />
    </div>
  );
  return (
    <ProductPurchase
      checkMark={!isGiftCard && <CheckMarkIcon />}
      sizeGuide={!isComfyrobe && sizeGuide}
      storeReviews={isComfyrobe && (
        <div className={`${styles.reviewSummary} ${styles.comfyReviewSummary}`}>
          <Suspense fallback={null}>
            <StoreReviewSummary />
          </Suspense>
        </div>
      )}
    >
      {isGiftCard ? (
        <ul className={styles.trust}>
          <li><GiftIcon />Leveres digitalt</li>
          <li><CheckMarkIcon />Kan lagres i Apple Wallet</li>
        </ul>
      ) : (
        <ul className={styles.trust}>
          <li><TruckOutlineIcon />Gratis frakt fra 999 kr</li>
          <li>
            <ReturnsOutlineIcon />
            <Link href="/frakt-og-retur">Gratis størrelsesbytte</Link>
          </li>
          {isComfyrobe && <li><TruckOutlineIcon />Rask levering</li>}
        </ul>
      )}
      {isComfyrobe && sizeGuide}
      {process.env.KLARNA_IDENTITY_ENABLED === 'true' && <KlarnaProductPreferences />}
      {!isComfyrobe && !isGiftCard && (
        <div className={styles.reviewSummary}>
          <Suspense fallback={null}>
            <ProductReviews productId={product.id} />
          </Suspense>
        </div>
      )}
      <ProductDescription
        handle={product.handle}
        descriptionHtml={product.descriptionHtml}
      />
    </ProductPurchase>
  );
}
