import { comfyrobeData } from '@/lib/products/sizeGuideData';
import type {
  Product,
  ProductGroup,
  QuantitativeValue,
  WithContext,
} from 'schema-dts';

type ProductNode = Extract<Product, { '@type': 'Product' }>;

export type ComfyrobeSnapshot = Omit<WithContext<ProductGroup>, 'hasVariant'> & {
  productGroupID: string;
  hasVariant: ProductNode[];
};

function parseMeasurementCm(raw: string): number | undefined {
  const cleaned = raw.replace(/cm$/i, '').trim();
  const fractionMatch = cleaned.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  if (fractionMatch) {
    const whole = Number(fractionMatch[1]);
    const num = Number(fractionMatch[2]);
    const den = Number(fractionMatch[3]);
    if (Number.isFinite(whole) && Number.isFinite(num) && den > 0) {
      return whole + num / den;
    }
  }
  const numeric = Number(cleaned.replace(',', '.'));
  return Number.isFinite(numeric) && numeric > 0 ? numeric : undefined;
}

function buildComfyrobeMeasurements(columnKey: 'xs' | 'lxl'): QuantitativeValue[] {
  const items: QuantitativeValue[] = [];
  for (const row of comfyrobeData) {
    const parsed = parseMeasurementCm(row[columnKey]);
    if (parsed !== undefined) {
      items.push({
        '@type': 'QuantitativeValue',
        name: row.measurement,
        value: parsed,
        unitCode: 'CMT',
      });
    }
  }
  return items;
}

const comfyrobeEditorialDescription =
  'Comfyrobe™ er en romslig, værbeskyttende unisexjakke og skiftekåpe med vanntett og vindtett HydroGuard™-skall (8 000 mm vannsøyle, pustende PU-membran 3 000 g/m²/24t) og 250 g/m² SherpaCore™-fôr for bruk etter isbad, ved båt, bobil, hytte, terrasse og i hverdagen.';

/**
 * Verifiserte produkt- og målfakta for Comfyrobe™ (XS og XL).
 * Kilder: src/lib/products/content.ts og src/lib/products/sizeGuideData.ts.
 * Pris, tilgjengelighet, SKU/GTIN og omtaler hentes alltid live i buildProductJsonLd.ts.
 * Størrelse M (variant 43959919083768) er avviklet og ekskluderes fullstendig.
 */
export const comfyrobeVariants: ProductNode[] = [
  {
    '@type': 'Product',
    '@id': 'https://utekos.no/produkter/comfyrobe#variant-43959919051000',
    name: 'Comfyrobe™ Fjellnatt, XS',
    productID: 'gid://shopify/ProductVariant/43959919051000',
    url: 'https://utekos.no/produkter/comfyrobe?variant=43959919051000',
    color: 'Fjellnatt',
    size: 'XS',
    description: comfyrobeEditorialDescription,
    weight: {
      '@type': 'QuantitativeValue',
      value: 1.5,
      unitCode: 'KGM',
    },
    hasMeasurement: buildComfyrobeMeasurements('xs'),
  },
  {
    '@type': 'Product',
    '@id': 'https://utekos.no/produkter/comfyrobe#variant-43959919116536',
    name: 'Comfyrobe™ Fjellnatt, XL',
    productID: 'gid://shopify/ProductVariant/43959919116536',
    url: 'https://utekos.no/produkter/comfyrobe?variant=43959919116536',
    color: 'Fjellnatt',
    size: 'XL',
    description: comfyrobeEditorialDescription,
    weight: {
      '@type': 'QuantitativeValue',
      value: 1.7,
      unitCode: 'KGM',
    },
    hasMeasurement: buildComfyrobeMeasurements('lxl'),
  },
];

export const comfyrobe: ComfyrobeSnapshot = {
  '@context': 'https://schema.org',
  '@type': 'ProductGroup',
  '@id': 'https://utekos.no/produkter/comfyrobe#product-group',
  productGroupID: 'comfyrobe',
  name: 'Comfyrobe™',
  description: comfyrobeEditorialDescription,
  url: 'https://utekos.no/produkter/comfyrobe',
  category: 'Apparel & Accessories > Clothing > Outerwear > Coats & Jackets > Rain Coats',
  material: [
    'Polyester',
    'HydroGuard™ PU-membran',
    'SherpaCore™ syntetisk lammeullsfleece',
  ],
  audience: {
    '@type': 'PeopleAudience',
    suggestedGender: 'unisex',
    audienceType: 'Voksne',
  },
  variesBy: ['https://schema.org/size'],
  additionalProperty: [
    {
      '@type': 'PropertyValue',
      name: 'Ytterstoff',
      value: 'HydroGuard™ Shell i 100 % polyester med pustende PU-membran, 130 g/m²',
    },
    {
      '@type': 'PropertyValue',
      name: 'Innerfôr',
      value: 'SherpaCore™ i 100 % polyester antipeeling-behandlet fleece, 250 g/m²',
    },
    {
      '@type': 'PropertyValue',
      name: 'Vannsøyle',
      value: '8 000 mm',
    },
    {
      '@type': 'PropertyValue',
      name: 'Pusteevne',
      value: '3 000 g/m²/24t',
    },
    {
      '@type': 'PropertyValue',
      name: 'Glidelåser',
      value: 'Toveis YKK®',
    },
    {
      '@type': 'PropertyValue',
      name: 'Modellnummer',
      value: '1305UNISEX',
    },
    {
      '@type': 'PropertyValue',
      name: 'Totalvekt',
      value: '1 500 g (XS), 1 700 g (XL) (±5 %)',
    },
  ],
  hasVariant: comfyrobeVariants,
};
