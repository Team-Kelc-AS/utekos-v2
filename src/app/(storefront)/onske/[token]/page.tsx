import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/dist/client/components/not-found";
import { getProduct } from "@/lib/shopify/getProduct";
import { productTitle } from "@/lib/catalog/productTitle";
import { productGallery } from "@/lib/products/gallery";
import { productAvailability } from "@/lib/products/availability";
import { formatMoney } from "@/lib/products/money";
import { optionParam, publicVariants, variantHref } from "@/lib/products/variants";
import { slugifyVariantOption } from "@/lib/products/slugifyVariantOption";
import { productSocialImages } from "@/lib/seo/productSocialImages";
import { absoluteUrl } from "@/lib/seo/site";
import { openWish } from "@/lib/wish/token";
import { isGiftCardProduct } from "@/lib/products/giftCard";
import { wishShareTitle } from "@/lib/wish/shared";
import { googleSansFlex } from "@/lib/fonts";
import { AddToCart } from "@/components/commerce/AddToCart";
import { GiftIcon } from "@/components/utekos-icons/GiftIcon";
import { CheckMarkIcon } from "@/components/utekos-icons/CheckMarkIcon";
import { TruckOutlineIcon } from "@/components/utekos-icons/TruckOutlineIcon";
import { ReturnsOutlineIcon } from "@/components/utekos-icons/ReturnsOutlineIcon";
import commerceStyles from "@/components/commerce/commerce.module.css";
import styles from "./wish-page.module.css";

// Invalid or expired links must answer 404, so the route waits for validation.
export const instant = false;

type Props = { params: Promise<{ token: string }> };

async function loadWish(token: string) {
  // Expiry is checked against the request time, never a prerendered clock.
  await connection();
  const wish = openWish(token);
  if (!wish) return null;
  const product = await getProduct(wish.handle);
  const variant = product
    ? publicVariants(product).find((item) => item.id === wish.variantId)
    : undefined;
  return product && variant && !isGiftCardProduct(product) ? { wish, product, variant } : null;
}

function variantLabel(variant: { selectedOptions: { name: string; value: string }[] }) {
  return variant.selectedOptions
    .filter((option) => option.value !== "Default Title")
    .map((option) => option.value)
    .join(" / ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const data = await loadWish(token);
  if (!data) notFound();
  const { wish, product, variant } = data;
  const name = productTitle(product);
  const title = wishShareTitle(wish.name);
  const description = `${name}${variantLabel(variant) ? `, ${variantLabel(variant)}` : ""}. Riktig variant er valgt.`;
  // Approved color image first, then the variant's own gallery image.
  const color = variant.selectedOptions.find((option) => optionParam(option.name) === "farge")?.value;
  const social = color ? productSocialImages[product.handle]?.[slugifyVariantOption(color)] : undefined;
  const gallery = productGallery(product, variant).desktop[0];
  const image = social
    ? { ...social, url: absoluteUrl(social.url) }
    : gallery
      ? {
          url: absoluteUrl(gallery.url),
          alt: gallery.altText?.trim() || name,
          ...(gallery.width > 0 && { width: gallery.width }),
          ...(gallery.height > 0 && { height: gallery.height }),
        }
      : undefined;

  return {
    title,
    description,
    // A wish is private to the people it is sent to.
    robots: { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: "Utekos",
      locale: "nb_NO",
      title,
      description,
      ...(image && { images: [image] }),
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image && { images: [{ url: image.url, alt: image.alt }] }),
    },
  };
}

export default function WishPage({ params }: Props) {
  return (
    <main className={`${googleSansFlex.variable} ${styles.page}`}>
      <Suspense fallback={<div className={styles.fallback} aria-hidden="true" />}>
        <WishContent params={params} />
      </Suspense>
    </main>
  );
}

async function WishContent({ params }: Props) {
  const { token } = await params;
  const data = await loadWish(token);
  if (!data) notFound();
  const { wish, product, variant } = data;
  const title = productTitle(product);
  const label = variantLabel(variant);
  const image = productGallery(product, variant).desktop[0];
  const availability = productAvailability(variant);
  const compare =
    variant.compareAtPrice &&
    variant.compareAtPrice.currencyCode === variant.price.currencyCode &&
    Number(variant.compareAtPrice.amount) > Number(variant.price.amount)
      ? variant.compareAtPrice
      : null;
  const heading = wish.name ? `${wish.name} ønsker seg denne til jul` : "Et juleønske til deg";

  return (
    <article className={styles.wish} aria-labelledby="wish-title">
      <header className={styles.intro}>
        <p className={styles.eyebrow}>
          <GiftIcon size={18} />
          Et juleønske
        </p>
        <h1 id="wish-title" className={styles.title}>{heading}</h1>
        {wish.message && (
          <blockquote className={styles.message}>
            <p>«{wish.message}»</p>
          </blockquote>
        )}
      </header>

      <div className={styles.media}>
        {image && (
          <Image
            src={image.url}
            alt={image.altText?.trim() || title}
            width={image.width > 0 ? image.width : 1200}
            height={image.height > 0 ? image.height : 1500}
            sizes="(min-width: 1024px) 560px, 100vw"
            preload
            className={styles.image}
          />
        )}
      </div>

      <div className={styles.purchase}>
        <section className={styles.card} aria-label="Gaven">
          <h2 className={styles.productTitle}>{title}</h2>
          {label && <p className={styles.variant}>{label}</p>}
          <div className={styles.price}>
            <strong>{formatMoney(variant.price)}</strong>
            {compare && <del>{formatMoney(compare)}</del>}
          </div>
          <p className={styles.stock}>
            {availability.schema === "https://schema.org/InStock" && <CheckMarkIcon size={20} />}
            {availability.label}
          </p>
          <div className={styles.actions}>
            <AddToCart
              handle={product.handle}
              variantId={variant.id}
              available={variant.availableForSale}
              label="Kjøp gaven"
              unavailableLabel="Ikke tilgjengelig nå"
            />
            <Link
              href={variantHref(product.handle, variant, product.variants.nodes)}
              className={`${commerceStyles.secondary} ${styles.details}`}
            >
              Se alt om produktet
            </Link>
          </div>
          <ul className={styles.trust}>
            <li><TruckOutlineIcon />Gratis frakt fra 999 kr</li>
            <li>
              <ReturnsOutlineIcon />
              <Link href="/frakt-og-retur">Gratis størrelsesbytte</Link>
            </li>
          </ul>
        </section>

        <p className={styles.note}>
          Ønsket ble laget på utekos.no. {wish.name || "Avsenderen"} får ikke vite om du kjøper.
        </p>
      </div>
    </article>
  );
}
