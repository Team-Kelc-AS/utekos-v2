import "server-only";
import Image from "next/image";
import type { ReactNode } from "react";
import { giftCardArtwork } from "@/lib/catalog/giftCardArtwork";
import { giftCardValueLabel } from "@/lib/products/giftCard";
import { formatMoney } from "@/lib/products/money";
import { publicVariants, variantHref } from "@/lib/products/variants";
import type { ProductVariant, ShopifyProduct } from "@/lib/shopify/product-types";
import { CollapsingGiftCard, ShareGiftCard } from "./GiftCardControls";
import styles from "./GiftCardMobile.module.css";
import productStyles from "./product.module.css";

type HeaderProps = {
  product: ShopifyProduct;
  variant: ProductVariant;
  title: string;
  wishlist: ReactNode;
};

export function GiftCardHeader({ product, variant, title, wishlist }: HeaderProps) {
  const variants = publicVariants(product);
  const index = variants.findIndex((item) => item.id === variant.id);
  const artwork = giftCardArtwork[index % giftCardArtwork.length] ?? giftCardArtwork[0];
  const price = formatMoney(variant.price);
  const href = variantHref(product.handle, variant, product.variants.nodes);
  return (
    <CollapsingGiftCard>
      <div className={styles.face} data-artwork={artwork.color}>
        <Image
          className={styles.art}
          src={artwork.src}
          alt={artwork.alt}
          width={1254}
          height={1254}
          sizes="96px"
        />
        <div className={`${productStyles.titleRow} ${styles.summary}`} data-tracking-view-target>
          <h1 id="product-title">{title}</h1>
          <span className={styles.value}>{price}</span>
          <div className={styles.actions}>
            <ShareGiftCard key={variant.id} href={href} label={giftCardValueLabel(variant)} />
            {wishlist}
          </div>
        </div>
      </div>
    </CollapsingGiftCard>
  );
}

const benefits = [
  ["Gift", "Mottakeren velger selv", "Gi bort varme uten å gjette størrelse."],
  ["Email", "Digital levering", "Gi gaven videre uten å vente på posten."],
  ["Wallet", "Apple Wallet", "Lagre gavekortet på iPhone etter kjøpet."],
] as const;

export function GiftCardBenefits() {
  return (
    <ul className={styles.benefits}>
      {benefits.map(([icon, name, detail]) => (
        <li key={icon}>
          <Image src={`/images/gaveguide/glass-${icon}.png`} alt="" width={42} height={42} unoptimized />
          <div>
            <strong>{name}</strong>
            <span>{detail}</span>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function GiftCardOption({ variant, value }: { variant?: ProductVariant; value: string }) {
  if (!variant) return value;
  const label = giftCardValueLabel(variant);
  const price = formatMoney(variant.price);
  return (
    <>
      <span className={styles.originalLabel}>{label}</span>
      <span className={styles.mobileLabel}>
        <span>{label === price ? "Gavekort" : variant.title}</span>
        <strong>{price}</strong>
      </span>
    </>
  );
}
