import "server-only";
import { cache } from "react";
import type { ProductSummary } from "@/lib/shopify/getProductListing";
import {
  prepareHytteProduct,
  hytteVariantCards,
} from "@/lib/catalog/hytteProducts";
import { getProduct } from "@/lib/shopify/getProduct";
import dunFjellbla from "../../../../public/images/kunnskap/dun_1440_1800.webp";
import mikrofiberBobilMedium from "../../../../public/images/kunnskap/original_bobil_1440x1800.webp";
import mikrofiberBobilLarge from "../../../../public/images/kunnskap/original_bobil_1440x1800_2.webp";
import stapperHytte from "../../../../public/images/kunnskap/stapper_45.webp";

// Existing originals, visually checked against Dun's Fjellblå and Vargnatt variants.
const dunImages = {
  Fjellblå: {
    url: dunFjellbla.src,
    width: dunFjellbla.width,
    height: dunFjellbla.height,
    altText: "Utekos Dun™ i Fjellblå i bruk ved en snødekt fjellutsikt",
  },
  Vargnatt: {
    url: "https://cdn.shopify.com/s/files/1/0634/2154/6744/files/Dun-Vargnatt-Full-Front-1200x1200.webp?v=1786208128",
    width: 1600,
    height: 1600,
    altText: "Utekos Dun™ i Vargnatt med oransje detaljer, sett forfra",
  },
};

const mikrofiberImages = {
  Medium: {
    url: mikrofiberBobilMedium.src,
    width: mikrofiberBobilMedium.width,
    height: mikrofiberBobilMedium.height,
    altText:
      "Kvinne i fjellblå Utekos Mikrofiber™ med en kopp ved siden av en bobil",
  },
  Large: {
    url: mikrofiberBobilLarge.src,
    width: mikrofiberBobilLarge.width,
    height: mikrofiberBobilLarge.height,
    altText: "Kvinne i fjellblå Utekos Mikrofiber™ sittende ved en bobil",
  },
};

const stapperImage = {
  url: stapperHytte.src,
  width: stapperHytte.width,
  height: stapperHytte.height,
  altText: "Svart Utekos Stapper™ kompresjonsbag ved en hytte om vinteren",
};

export const getHytteCards = cache(async (summaries: ProductSummary[]) => {
  const products = (
    await Promise.all(
      summaries.map((product) => getProduct(product.handle)),
    )
  )
    .map((product) =>
      prepareHytteProduct(product, dunImages, mikrofiberImages, stapperImage),
    )
    .filter((product) => product !== null);
  return hytteVariantCards(products);
});
