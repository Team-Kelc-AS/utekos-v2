import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UtekosCardQueue, type QueueItem } from "@/components/card-queue/UtekosCardQueue";
import { giftCardArtwork } from "@/lib/catalog/giftCardArtwork";
import { productTitle } from "@/lib/catalog/productTitle";
import { formatMoney } from "@/lib/products/money";
import { optionParam, publicVariants, resolveVariant, variantHref } from "@/lib/products/variants";
import { getProduct } from "@/lib/shopify/getProduct";
import styles from "@/components/card-queue/utekos-card-queue.module.css";

export const metadata: Metadata = {
  title: "Finn din Utekos",
  robots: { index: false, follow: false },
};

const assortment = ["utekos-techdown", "utekos-mikrofiber", "comfyrobe", "utekos-stapper", "gavekort"];
const variantsPerProduct = 4;

async function loadItems(handle: string): Promise<{ items: QueueItem[]; deck: QueueItem[] } | null> {
  const product = await getProduct(handle);
  if (!product) return null;
  const variants = publicVariants(product);
  const stocked = variants.filter(({ availableForSale, currentlyNotInStock }) =>
    availableForSale && !currentlyNotInStock);
  const preferred = resolveVariant({ handle, variants: { nodes: stocked } });
  const colorOf = (variant: (typeof variants)[number]) => variant.selectedOptions
    .find(({ name }) => optionParam(name) === "farge")?.value;
  const ordered = preferred ? [preferred, ...stocked.filter(({ id }) => id !== preferred.id)] : stocked;
  const colors = new Set<string>();
  const colorLeaders = ordered.filter((variant) => {
    const color = colorOf(variant);
    if (!color || colors.has(color)) return false;
    colors.add(color);
    return true;
  });
  const deckIds = new Set([...(preferred ? [preferred] : []), ...colorLeaders, ...ordered].map(({ id }) => id));
  const title = productTitle(product);
  const items = variants.map((variant) => {
    const label = product.isGiftCard ? "" : variant.selectedOptions
      .filter(({ name, value }) => optionParam(name) !== "kjonn" && value !== "Default Title")
      .map(({ value }) => value).join(" · ");
    const photo = variant.image ?? product.images.nodes[0];
    return {
      productId: product.id,
      handle,
      id: variant.id,
      title,
      label,
      price: formatMoney(variant.price),
      image: product.isGiftCard ? { url: giftCardArtwork[0].src, alt: giftCardArtwork[0].alt } :
        photo ? { url: photo.url, alt: photo.altText || title } : undefined,
      href: variantHref(handle, variant, variants),
      available: variant.availableForSale,
    };
  });
  const byId = new Map(items.map((item) => [item.id, item]));
  const deck = [...deckIds].slice(0, variantsPerProduct).flatMap((id) => byId.get(id) ?? []);
  return { items, deck };
}

export default async function CardQueuePage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  const results = await Promise.allSettled(assortment.map(loadItems));
  const groups = results.flatMap((result, index) => {
    if (result.status === "fulfilled") return result.value ?? [];
    console.error("Kunne ikke hente produkt til kortkøen", assortment[index]);
    return [];
  });
  const items = groups.flatMap((group) => group.items);
  const deck = Array.from({ length: variantsPerProduct }, (_, variantIndex) =>
    groups.flatMap((group) => group.deck[variantIndex] ?? [])).flat();
  return (
    <main className={styles.presentation} data-card-queue-preview="">
      <div className={styles.device}>
        <div className={styles.screen}>
          <div className={styles.island} aria-hidden="true" />
          <UtekosCardQueue items={items} deck={deck} />
          <div className={styles.homeIndicator} aria-hidden="true" />
        </div>
      </div>
    </main>
  );
}
