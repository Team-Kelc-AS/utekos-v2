import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { KlarnaLogo } from "@/components/payments/KlarnaLogo";
import { VippsLogo } from "@/components/payments/VippsLogo";
import { OsCaravanSizeGuideDialog } from "@/components/size-guide/os-caravan/OsCaravanSizeGuideDialog";
import { christmasReturnPolicy } from "@/lib/commerce/returnPolicy";
import { modelPriceRange, type ModelVariant } from "@/lib/catalog/modelPurchase";
import { productAvailability } from "@/lib/products/availability";
import { TECHDOWN_PRODUCT_GALLERY_IMAGES } from "@/lib/products/gallery/techdown/productGalleryImages";
import { getProductSizeGuideDialogContent } from "@/lib/products/getProductSizeGuideContent";
import { formatMoney } from "@/lib/products/money";
import { TECH_DOWN_SIZES } from "@/lib/products/techDownSizes";
import { publicVariants, variantHref } from "@/lib/products/variants";
import { productCommerce } from "@/lib/shopify/commerce";
import { getProduct } from "@/lib/shopify/getProduct";
import { ChristmasCampaignJsonLd } from "./ChristmasCampaignJsonLd";
import { TechDownPurchaseControls, type PurchaseVariantDetails } from "./TechDownPurchaseControls";
import { TechDownReviewTeaser } from "./TechDownReviewTeaser";
import styles from "./techdown-purchase.module.css";

const HANDLE = "utekos-techdown";
const PRODUCT_PATH = `/produkter/${HANDLE}`;

/* Tre fordeler, alle hentet fra produktbeskrivelsen i src/lib/products/content.ts
 * (3-i-1-funksjonalitet, CloudWeave™-isolasjonen og passformen). */
const BENEFITS = [
  { title: "Tre måter å bruke den på", text: "Full lengde, oppjustert eller som parkas." },
  { title: "Varm også når det er fuktig", text: "Isolasjonen tåler fukt og tørker raskt." },
  { title: "Romslig unisex-passform", text: "God plass til ekstra lag under." },
] as const;

const productPhoto = TECHDOWN_PRODUCT_GALLERY_IMAGES.find(image => image.id === "utekos-techdown-desktop-4");

/**
 * Seksjon 2: produktet og kjøpet samlet på ett sted.
 * Rekkefølge og begrunnelse: docs/design/julegaver-landingsside-2026.md.
 */
async function loadProduct() {
  try {
    return await getProduct(HANDLE);
  } catch (error) {
    // En treg eller utilgjengelig Storefront API skal ikke ta ned hele kampanjesiden.
    console.error("Kunne ikke hente TechDown til julekampanjen", error);
    return null;
  }
}

export async function TechDownPurchase() {
  const product = await loadProduct();
  const shopifyVariants = product ? publicVariants(product) : [];

  if (!product || !shopifyVariants.length) {
    return (
      <section id="bestselgere" className={styles.section} aria-labelledby="techdown-kjop-tittel">
        <div className={styles.unavailable}>
          <h2 id="techdown-kjop-tittel">Utekos TechDown™</h2>
          <p>Vi får ikke hentet størrelser og priser akkurat nå.</p>
          <Link href={PRODUCT_PATH} prefetch={false}>Se Utekos TechDown™</Link>
        </div>
      </section>
    );
  }

  // `available` følger produktsiden: alt som kan bestilles kan legges i handlekurven.
  // Lagerstatus vises separat, så en bestillingsvare aldri ser ut som en lagervare.
  const variants: ModelVariant[] = shopifyVariants.map(variant => ({
    id: variant.id,
    selectedOptions: variant.selectedOptions.map(({ name, value }) => ({ name, value })),
    price: variant.price,
    available: variant.availableForSale,
    image: variant.image,
  }));
  const details: Record<string, PurchaseVariantDetails> = Object.fromEntries(
    shopifyVariants.map(variant => {
      const availability = productAvailability(variant);
      return [variant.id, {
        label: availability.label,
        inStock: variant.availableForSale && !variant.currentlyNotInStock,
        commerce: productCommerce(product, variant),
      }];
    }),
  );
  const sizeHints = Object.fromEntries(TECH_DOWN_SIZES.map(entry => [entry.size, entry.heightGuide]));
  const preview = shopifyVariants.find(variant => variant.availableForSale && !variant.currentlyNotInStock) ?? shopifyVariants[0];
  const range = modelPriceRange(variants);
  const price = range && range.min.amount !== range.max.amount
    ? `Fra ${formatMoney(range.min)}`
    : formatMoney(preview.price);

  return (
    <section
      id="bestselgere"
      className={styles.section}
      aria-labelledby="techdown-kjop-tittel"
      data-journey-section="purchase"
    >
      <ChristmasCampaignJsonLd
        variants={shopifyVariants.map(variant => ({
          title: variant.title,
          href: variantHref(product.handle, variant, shopifyVariants),
          price: variant.price,
          available: variant.availableForSale,
          image: variant.image ?? product.images.nodes[0],
        }))}
      />
      <div className={styles.inner}>
        <header className={styles.intro}>
          <h2 id="techdown-kjop-tittel">Utekos TechDown™</h2>
          <p>Et varmt og allsidig komfortplagg for hytta, bobilen og terrassen.</p>
        </header>

        {productPhoto && (
          <div className={styles.media}>
            <Image
              src={productPhoto.url}
              alt={productPhoto.altText ?? "Utekos TechDown™"}
              width={productPhoto.width}
              height={productPhoto.height}
              sizes="(min-width: 1024px) 34rem, (min-width: 768px) 44vw, 100vw"
              className={styles.image}
            />
          </div>
        )}

        <div className={styles.details}>
          <ul className={styles.benefits} aria-label="Dette får mottakeren">
            {BENEFITS.map(benefit => (
              <li key={benefit.title}>
                <strong>{benefit.title}</strong>
                <span>{benefit.text}</span>
              </li>
            ))}
          </ul>

          <TechDownPurchaseControls
            handle={product.handle}
            variants={variants}
            details={details}
            sizeHints={sizeHints}
            previewVariantId={preview.id}
            initialPrice={price}
            reviews={
              <Suspense fallback={<div className={styles.reviewPlaceholder} aria-hidden="true" />}>
                <TechDownReviewTeaser productId={product.id} />
              </Suspense>
            }
            sizeGuide={
              <OsCaravanSizeGuideDialog
                content={{ ...getProductSizeGuideDialogContent(product), description: "" }}
                appearance="quiet-luxury"
                trackingData={{ product_handle: product.handle, placement: "julegaver-purchase" }}
                triggerClassName={styles.sizeGuideButton}
              />
            }
          >
            <ul className={styles.reassurance} aria-label="Trygt å handle">
              <li>
                <strong>{christmasReturnPolicy.days} dagers gratis retur</strong>
                <span>Gjelder gavekjøp frem til julaften</span>
              </li>
              <li>
                <strong>Gratis størrelsesbytte</strong>
                <span>Samme modell og farge</span>
              </li>
              <li>
                <strong>Gratis frakt fra 999 kr</strong>
                <span>Normalt 1–4 virkedager fra PostNord henter pakken</span>
              </li>
            </ul>
            <p className={styles.returnRate}>Bare 1 av 100 bestillinger ender i retur eller kansellering.</p>
            <div className={styles.payment}>
              <span>Betal trygt med</span>
              <span className={styles.paymentMark}><VippsLogo role="img" aria-label="Vipps" /></span>
              <span className={styles.paymentMark}><KlarnaLogo role="img" aria-label="Klarna" /></span>
            </div>
            <Link href="/frakt-og-retur" prefetch={false} className={styles.textLink}>
              Les vilkårene for frakt og retur
            </Link>

            <div className={styles.giftAlternative}>
              <p>Usikker på størrelsen? La mottakeren selv velge produkt og størrelse med et Utekos-gavekort.</p>
              <a href="#gavekort" className={styles.secondaryButton}>
                Se gavekort
              </a>
            </div>

            <Link href={PRODUCT_PATH} prefetch={false} className={styles.textLink}>
              Se all produktinformasjon om Utekos TechDown™
            </Link>
          </TechDownPurchaseControls>
        </div>
      </div>
    </section>
  );
}
