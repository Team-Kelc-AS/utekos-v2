"use client";

import type { ReactNode } from "react";
import { AddToCart } from "@/components/commerce/AddToCart";
import { ComfyrobeBuyNowButton } from "@/components/commerce/ComfyrobeBuyNowButton";
import { KlarnaProductExpressCheckout } from "@/components/klarna/KlarnaProductExpressCheckout";
import { WishlistButton } from "@/components/wishlist/WishlistButton";
import { WishButton } from "@/components/wish/WishButton";
import { useProductSelection } from "./ProductSelection";
import { VariantOptions } from "./VariantOptions";
import styles from "./product.module.css";
import commerceStyles from "@/components/commerce/commerce.module.css";

export function ProductPurchase({ children, checkMark, sizeGuide, storeReviews }: {
  children: ReactNode;
  checkMark: ReactNode;
  sizeGuide: ReactNode;
  storeReviews: ReactNode;
}) {
  const { model, variant, selection } = useProductSelection();
  const { handle, title, productId, isGiftCard } = model;
  const { id, label, price, available, availability, checkoutSize } = variant;

  function purchaseButton(compact = false) {
    return checkoutSize ? (
      <ComfyrobeBuyNowButton size={checkoutSize} className={commerceStyles.primary}>
        Kjøp nå
      </ComfyrobeBuyNowButton>
    ) : (
      <AddToCart handle={handle} variantId={id} available={available} compact={compact} />
    );
  }

  return (
    <>
      <div
        className={`${styles.grid} ${handle === "utekos-techdown" ? styles.mobileSummaryFirst : ""}`}
        data-product-variant={id}
        data-tracking-route={`/produkter/${handle}`}
        data-tracking-product={`/produkter/${handle}`}
        data-tracking-selection={selection}
        data-tracking-commerce={variant.commerce}
      >
        <div
          className={styles.galleryColumn}
          data-gallery-product={handle}
          data-gallery-mobile-format={variant.fullWidth ? "3:4" : undefined}
        >
          {variant.gallery}
        </div>
        <section className={styles.purchase} aria-labelledby="product-title" data-journey-section="purchase">
          <div className={styles.titleRow}>
            <h1 id="product-title">{title}</h1>
            <WishlistButton
              productId={productId}
              handle={handle}
              variantId={id}
              title={title}
              returnTo={variant.href}
              showLabel
              className={styles.wishlistButton}
            />
          </div>
          {storeReviews}
          <div className={styles.price}>
            <strong>{price}</strong>
            {variant.compare && <del>{variant.compare}</del>}
          </div>
          <VariantOptions sizeGuide={sizeGuide} />
          {(!isGiftCard || !available) && (
            <p className={styles.stock}>
              {availability.schema === "https://schema.org/InStock" && checkMark}
              {availability.label}
            </p>
          )}
          <div className={styles.purchaseActions}>
            {purchaseButton()}
            {variant.express && (
              <KlarnaProductExpressCheckout key={id} handle={handle} variantId={id} />
            )}
          </div>
          {model.canWish && available && (
            <WishButton key={id} handle={handle} variantId={id} title={title} variantLabel={label} />
          )}
          {children}
        </section>
      </div>
      <aside className={styles.sticky} aria-label="Kjøp valgt variant">
        <div>
          <strong>{title}</strong>
          <span>{variant.summary}</span>
        </div>
        <div>{purchaseButton(true)}</div>
      </aside>
    </>
  );
}
