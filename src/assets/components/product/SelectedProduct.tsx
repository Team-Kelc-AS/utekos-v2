import "server-only";
import { Fragment, Suspense } from "react";
import { productCommerce } from "@/lib/shopify/commerce";
import { selectionKey } from "@/lib/tracking/selection-key";
import Link from "next/link";
import { notFound } from "next/dist/client/components/not-found";
import type { ShopifyProduct } from "@/lib/shopify/product-types";
import { productTitle } from "@/lib/catalog/productTitle";
import { productGallery } from "@/lib/products/gallery";
import { productVariantVideo } from "@/lib/products/variantVideos";
import { formatMoney } from "@/lib/products/money";
import { productAvailability } from "@/lib/products/availability";
import {
  optionParam,
  publicVariants,
  resolveVariant,
  variantHref,
  variantOptions,
  type ProductSearchParams,
} from "@/lib/products/variants";
import { giftCardValueLabel, isGiftCardProduct } from "@/lib/products/giftCard";
import { ProductReviews, StoreReviewSummary } from "./ProductReviews";
import { ProductDescription } from "./ProductDescription";
import { ProductGallery } from "./ProductGallery";
import { VariantOptions } from "./VariantOptions";
import { OsCaravanSizeGuideDialog } from "@/components/size-guide/os-caravan/OsCaravanSizeGuideDialog";
import { getProductSizeGuideDialogContent } from "@/lib/products/getProductSizeGuideContent";
import { AddToCart } from "@/components/commerce/AddToCart";
import { Waitlist } from "@/components/waitlist/Waitlist";
import { getWaitlistProduct } from "@/lib/waitlist/products";
import { ComfyrobeBuyNowButton } from "@/components/commerce/ComfyrobeBuyNowButton";
import { KlarnaProductPreferences } from "@/components/klarna/KlarnaPreferencesAccess";
import { KlarnaProductExpressCheckout } from "@/components/klarna/KlarnaProductExpressCheckout";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { WishButton } from "@/components/wish/WishButton";
import { wishLinksEnabled } from "@/lib/wish/token";
import { CheckMarkIcon } from "@/components/utekos-icons/CheckMarkIcon";
import { TruckOutlineIcon } from "@/components/utekos-icons/TruckOutlineIcon";
import { ReturnsOutlineIcon } from "@/components/utekos-icons/ReturnsOutlineIcon";
import { GiftIcon } from "@/components/utekos-icons/GiftIcon";
import styles from "./product.module.css";
import commerceStyles from "@/components/commerce/commerce.module.css";

export async function SelectedProduct({
  product,
  searchParams,
}: {
  product: ShopifyProduct;
  searchParams: Promise<ProductSearchParams>;
}) {
  const params = await searchParams;
  const variant = resolveVariant(product, params);
  if (!variant) notFound();
  const isComfyrobe = product.handle === "comfyrobe";
  const isGiftCard = isGiftCardProduct(product);
  const isMikrofiberBlue = product.handle === "utekos-mikrofiber" && variant.selectedOptions.some(
    (option) => optionParam(option.name) === "farge" && option.value === "Fjellblå",
  );
  const fullWidthMobileGallery = isComfyrobe || isMikrofiberBlue;
  const size = variant.selectedOptions.find(
    (option) => optionParam(option.name) === "storrelse",
  )?.value;
  const comfyCheckoutSize = isComfyrobe
    ? size === "XS"
      ? "xs"
      : size === "XL"
        ? "xl"
        : null
    : null;
  const comfyCheckoutButton = comfyCheckoutSize && variant.availableForSale ? (
    <ComfyrobeBuyNowButton size={comfyCheckoutSize} className={commerceStyles.primary}>
      Kjøp nå
    </ComfyrobeBuyNowButton>
  ) : null;
  const title = productTitle(product);
  const images = productGallery(product, variant);
  const waitlistProduct = getWaitlistProduct(product.handle);
  const comingSoon = !!waitlistProduct && !variant.availableForSale;
  const showVariantOptions =
    !waitlistProduct || publicVariants(product).some((item) => item.availableForSale);
  const options = showVariantOptions
    ? variantOptions(product, variant, isComfyrobe ? params : undefined)
        .map((option) => waitlistProduct && optionParam(option.name) === "storrelse"
          ? { ...option, values: option.values.filter((value) => value.available) }
          : option)
        .filter((option) => option.values.some((value) => value.value !== "Default Title"))
    : [];
  const compare =
    variant.compareAtPrice &&
    variant.compareAtPrice.currencyCode === variant.price.currencyCode &&
    Number(variant.compareAtPrice.amount) > Number(variant.price.amount)
      ? variant.compareAtPrice
      : null;
  const availability = productAvailability(variant);
  // A single denomination option maps each value to exactly one gift card variant.
  const giftCardLabels = isGiftCard && product.options.length === 1
    ? new Map(publicVariants(product).flatMap((item) =>
        item.selectedOptions.map((o) => [o.value, giftCardValueLabel(item)] as const),
      ))
    : null;
  const optionValueLabel = (value: string) => giftCardLabels?.get(value) ?? value;
  const label = variant.selectedOptions
    .filter((o) => o.value !== "Default Title")
    .map((o) => optionValueLabel(o.value))
    .join(" / ");
  return (
    <>
      <div
        className={`${styles.grid} ${product.handle === "utekos-techdown" ? styles.mobileSummaryFirst : ""}`}
        data-product-variant={variant.id}
        data-tracking-route={`/produkter/${product.handle}`}
        data-tracking-product={`/produkter/${product.handle}`}
        data-tracking-selection={selectionKey(params)}
        data-tracking-commerce={JSON.stringify(
          productCommerce(product, variant),
        )}
      >
        <div
          className={styles.galleryColumn}
          data-gallery-product={product.handle}
          data-gallery-mobile-format={fullWidthMobileGallery ? "3:4" : undefined}
        >
          <ProductGallery
            key={variant.id}
            {...images}
            title={title}
            mobileFullWidth={fullWidthMobileGallery}
            video={productVariantVideo(product.handle, variant)}
            mobileVideo={isComfyrobe}
            videoLabel={`${title} – ${label}`}
            showMobileControls={product.handle !== "utekos-techdown"}
          />
        </div>
        <section
          className={styles.purchase}
          aria-labelledby="product-title"
          data-journey-section="purchase"
        >
          <div className={styles.titleRow} data-tracking-view-target>
            <h1 id="product-title">{title}</h1>
            <WishlistButton
              productId={product.id}
              handle={product.handle}
              variantId={variant.id}
              title={title}
              returnTo={variantHref(
                product.handle,
                variant,
                product.variants.nodes,
              )}
              showLabel
              className={styles.wishlistButton}
            />
          </div>
          {isComfyrobe && (
            <div className={`${styles.reviewSummary} ${styles.comfyReviewSummary}`}>
              <Suspense fallback={null}>
                <StoreReviewSummary />
              </Suspense>
            </div>
          )}
          <div className={styles.price}>
            <strong>{formatMoney(variant.price)}</strong>
            {compare && <del>{formatMoney(compare)}</del>}
          </div>
          {options.length > 0 && (
            <VariantOptions selectedId={variant.id}>
              {options.map((option) => (
                  <Fragment key={option.name}>
                    <fieldset>
                      <legend>{option.name}</legend>
                      <div className={styles.optionValues}>
                        {option.values.map(
                          (value) =>
                            value.href && (
                              <Link
                                key={value.value}
                                href={value.href}
                                scroll={false}
                                data-variant
                                data-variant-option={optionParam(option.name)}
                                aria-current={value.selected ? "true" : undefined}
                                data-available={value.available}
                                className={`${styles.option} rounded-lg`}
                              >
                                {optionValueLabel(value.value)}
                                {!value.available && (
                                  <span className="sr-only"> – utsolgt</span>
                                )}
                              </Link>
                            ),
                        )}
                      </div>
                    </fieldset>
                    {!isComfyrobe && optionParam(option.name) === "storrelse" && (
                      <div
                        data-tracking-size-guide
                        className={styles.sizeGuideButton}
                      >
                        <OsCaravanSizeGuideDialog
                          content={getProductSizeGuideDialogContent(product)}
                          trackingData={{
                            product_handle: product.handle,
                            placement: "product-size-selector",
                          }}
                          triggerClassName={commerceStyles.primary}
                        />
                      </div>
                    )}
                  </Fragment>
                ))}
            </VariantOptions>
          )}
          {/* Digital gift cards have no stock; only an unavailable value needs a status. */}
          {!comingSoon && (!isGiftCard || !variant.availableForSale) && (
            <p className={styles.stock}>
              {availability.schema === "https://schema.org/InStock" && (
                <CheckMarkIcon />
              )}
              {availability.label}
            </p>
          )}
          <div className={styles.purchaseActions}>
            {comingSoon ? (
              <>
                <button type="button" className={commerceStyles.primary} disabled>Kommer snart</button>
                <Waitlist product={waitlistProduct} />
              </>
            ) : comfyCheckoutButton ?? (
              <AddToCart
                handle={product.handle}
                variantId={variant.id}
                available={variant.availableForSale}
              />
            )}
            {/* Shopify Checkout issues gift cards; the Klarna Express order bridge is for physical goods. */}
            {!isGiftCard && variant.availableForSale && (isComfyrobe || variant.currentlyNotInStock === false) && <KlarnaProductExpressCheckout key={variant.id} handle={product.handle} variantId={variant.id} />}
          </div>
          {!isGiftCard && variant.availableForSale && wishLinksEnabled() && (
            <WishButton
              key={variant.id}
              handle={product.handle}
              variantId={variant.id}
              title={title}
              variantLabel={label}
            />
          )}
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
          {isComfyrobe && (
            <div data-tracking-size-guide className={styles.sizeGuideButton}>
              <OsCaravanSizeGuideDialog
                content={getProductSizeGuideDialogContent(product)}
                trackingData={{
                  product_handle: product.handle,
                  placement: "product-size-selector",
                }}
                triggerClassName={commerceStyles.primary}
              />
            </div>
          )}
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
        </section>
      </div>
      {!comingSoon && (
        <aside className={styles.sticky} aria-label="Kjøp valgt variant">
          <div>
            <strong>{title}</strong>
            <span>
              {/* Gift card value labels already include the price. */}
              {isGiftCard && label ? label : (
                <>
                  {label}
                  {label ? " · " : ""}
                  {formatMoney(variant.price)}
                </>
              )}
            </span>
          </div>
          <div>
            {comfyCheckoutButton ?? (
              <AddToCart
                handle={product.handle}
                variantId={variant.id}
                available={variant.availableForSale}
                compact
              />
            )}
          </div>
        </aside>
      )}
    </>
  );
}
