import "server-only";
import { GavebevisChoice, WithoutProof } from "../commerce/GavebevisChoice";
import { Fragment, Suspense } from "react";
import { productCommerce } from "@/lib/shopify/commerce";
import { selectionKey } from "@/lib/tracking/selection-key";
import Link from "next/link";
import Image from "next/image";
import { ChevronRight, CirclePlus } from "lucide-react";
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
import { GiftCardBenefits, GiftCardHeader, GiftCardOption } from "./GiftCardMobile";
import giftStyles from "./GiftCardMobile.module.css";
import { PurchaseBar } from "./PurchaseBar";
import { ProductGallery } from "./ProductGallery";
import { VariantOptions } from "./VariantOptions";
import { OsCaravanSizeGuideDialog } from "@/components/size-guide/os-caravan/OsCaravanSizeGuideDialog";
import { getProductSizeGuideDialogContent } from "@/lib/products/getProductSizeGuideContent";
import {
  ProductQuantityProvider,
  ProductQuantitySelector,
  ProductQuantitySuffix,
} from "@/components/commerce/ProductQuantity";
import { AddToCart } from "@/components/commerce/AddToCart";
import { Waitlist } from "@/components/waitlist/Waitlist";
import { getWaitlistProduct } from "@/lib/waitlist/products";
import { ComfyrobeBuyNowButton } from "@/components/commerce/ComfyrobeBuyNowButton";
import { KlarnaProductPreferences } from "@/components/klarna/KlarnaPreferencesAccess";
import { KlarnaProductExpressCheckout } from "@/components/klarna/KlarnaProductExpressCheckout";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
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
  const isTechDown = product.handle === "utekos-techdown";
  const isComfyrobe = product.handle === "comfyrobe";
  const isGiftCard = isGiftCardProduct(product);
  const giftLayout = isGiftCard && product.handle === "gavekort" && product.options.length === 1;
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
  const singleHavdyp = isTechDown && options.some(option =>
    optionParam(option.name) === "farge" && option.values.length === 1 && option.values[0].value === "Havdyp"
  );
  const compare =
    variant.compareAtPrice &&
    variant.compareAtPrice.currencyCode === variant.price.currencyCode &&
    Number(variant.compareAtPrice.amount) > Number(variant.price.amount)
      ? variant.compareAtPrice
      : null;
  const availability = productAvailability(variant);
  // A single denomination option maps each value to exactly one gift card variant.
  const giftCardVariants = isGiftCard && product.options.length === 1
    ? new Map(publicVariants(product).flatMap((item) =>
        item.selectedOptions.map((o) => [o.value, item] as const),
      ))
    : null;
  const optionValueLabel = (value: string) => {
    const gift = giftCardVariants?.get(value);
    return gift ? giftCardValueLabel(gift) : value;
  };
  const label = variant.selectedOptions
    .filter((o) => o.value !== "Default Title")
    .map((o) => optionValueLabel(o.value))
    .join(" / ");
  const wishlist = (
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
      showLabel={!isTechDown}
      className={styles.wishlistButton}
    />
  );
  return (
    <ProductQuantityProvider
      key={product.id}
      variantId={variant.id}
      // Gift cards and backorders can be sold without units in stock.
      stock={!isGiftCard && variant.quantityAvailable && variant.quantityAvailable > 0
        ? variant.quantityAvailable : null}
      separateCart={!!comfyCheckoutButton}
    >
      <div
        className={`${styles.grid} ${isTechDown ? styles.techDown : ""} ${giftLayout ? giftStyles.gift : ""}`}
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
          data-gallery-mobile-format={isTechDown ? "1:1" : fullWidthMobileGallery ? "3:4" : undefined}
        >
          {isTechDown && <div className={styles.galleryWish}>{wishlist}</div>}
          <ProductGallery
            key={variant.id}
            {...images}
            title={title}
            mobileFullWidth={isTechDown || fullWidthMobileGallery}
            video={productVariantVideo(product.handle, variant)}
            mobileVideo={isComfyrobe}
            videoLabel={`${title} – ${label}`}
          />
        </div>
        <section
          className={styles.purchase}
          aria-labelledby="product-title"
          data-journey-section="purchase"
        >
          {giftLayout ? (
            <>
              <GiftCardHeader product={product} variant={variant} title={title} wishlist={wishlist} />
              <GiftCardBenefits />
            </>
          ) : (
            <div className={styles.titleRow} data-tracking-view-target>
              <h1 id="product-title">{title}</h1>
              {!isTechDown && wishlist}
            </div>
          )}
          {isComfyrobe && (
            <div className={`${styles.reviewSummary} ${styles.comfyReviewSummary}`}>
              <Suspense fallback={null}>
                <StoreReviewSummary />
              </Suspense>
            </div>
          )}
          <div className={`${styles.price} ${giftLayout ? giftStyles.desktopPrice : ""}`}>
            <strong>{formatMoney(variant.price)}</strong>
            {compare && <del>{formatMoney(compare)}</del>}
          </div>
          {options.length > 0 && (
            <VariantOptions selectedId={variant.id}>
              {options.filter(option => !singleHavdyp || optionParam(option.name) !== "farge").map((option) => (
                  <Fragment key={option.name}>
                    <fieldset>
                      <legend>{option.name}</legend>
                      <div className={`${styles.optionValues} ${giftLayout ? giftStyles.denominations : ""}`}>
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
                                {giftLayout ? (
                                  <GiftCardOption variant={giftCardVariants?.get(value.value)} value={value.value} />
                                ) : optionValueLabel(value.value)}
                                {!value.available && (
                                  <span className="sr-only"> – utsolgt</span>
                                )}
                              </Link>
                            ),
                        )}
                      </div>
                    </fieldset>
                    {!isComfyrobe && optionParam(option.name) === "storrelse" && (
                      isTechDown ? (
                        <Suspense fallback={null}>
                          <ProductReviews productId={product.id} compact />
                        </Suspense>
                      ) : <div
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
              {singleHavdyp && <span className={styles.havdyp}><span className="sr-only">Farge </span>Havdyp</span>}
              {availability.schema === "https://schema.org/InStock" && (
                <CheckMarkIcon />
              )}
              {availability.label}
            </p>
          )}
          {isTechDown && variant.availableForSale && <GavebevisChoice />}
          {variant.availableForSale && <ProductQuantitySelector />}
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
            {!isGiftCard && variant.availableForSale && (isComfyrobe || variant.currentlyNotInStock === false) && (
              <WithoutProof enabled={isTechDown}><KlarnaProductExpressCheckout
                key={variant.id}
                handle={product.handle}
                variantId={variant.id}
                shape="pill"
              /></WithoutProof>
            )}
          </div>
          {isGiftCard ? (
            <ul className={`${styles.trust} ${giftLayout ? giftStyles.desktopTrust : ""}`}>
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
          {isTechDown && size && (
            <div data-tracking-size-guide className={styles.sizeHelp}>
              <OsCaravanSizeGuideDialog
                content={getProductSizeGuideDialogContent(product)}
                trackingData={{ product_handle: product.handle, placement: "product-size-selector" }}
                triggerClassName={styles.sizeHelpTrigger}
              >
                <span>
                  <strong>Usikker på størrelsen?</strong>
                  Se mål og råd i størrelsesguiden.
                </span>
                <CirclePlus aria-hidden strokeWidth={1.7} />
              </OsCaravanSizeGuideDialog>
            </div>
          )}
          {!isComfyrobe && !isGiftCard && !isTechDown && (
            <div className={styles.reviewSummary}>
              <Suspense fallback={null}>
                <ProductReviews productId={product.id} />
              </Suspense>
            </div>
          )}
          {isTechDown && (
            <Link
              href="/produkter/utekos-techdown/3d"
              prefetch={false}
              className={styles.studioLink}
              aria-label="Se TechDown i 3D"
            >
              <span className={styles.studioPreview}>
                <Image src="/images/techdown-3d/oppjustert.webp" width={40} height={80} alt="" unoptimized />
              </span>
              <span>
                <strong>Se TechDown i 3D</strong>
                Roter og bytt lengde
              </span>
              <ChevronRight aria-hidden size={20} strokeWidth={1.8} />
            </Link>
          )}
          <ProductDescription
            handle={product.handle}
            descriptionHtml={product.descriptionHtml}
          />
        </section>
      </div>
      {!comingSoon && (
        <PurchaseBar contextual={isTechDown || giftLayout}>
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
              <ProductQuantitySuffix />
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
        </PurchaseBar>
      )}
    </ProductQuantityProvider>
  );
}
