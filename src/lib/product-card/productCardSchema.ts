import { z } from 'zod';

const nullableShortText = z.string().min(1).nullable();
const nullablePositiveNumber = z.number().positive().nullable();
const nullableNonNegativeInt = z.number().int().nonnegative().nullable();

export const fabricPropertiesSchema = z.strictObject({
  waterRepellent: z.boolean().nullable(),
  flameRetardant: z.boolean().nullable(),
  pfasFree: z.boolean().nullable(),
  downproof: z.boolean().nullable(),
});

export const fabricLayerSchema = z.strictObject({
  name: z.string().min(1),
  nameType: z.enum(['brand_defined', 'generic']),
  nameOwner: z.string().min(1).nullable(),
  technicalName: nullableShortText,
  material: nullableShortText,
  construction: nullableShortText,
  denier: nullableNonNegativeInt,
  threadDensityT: nullableNonNegativeInt,
  weightGsm: nullablePositiveNumber,
  waterColumnMm: nullableNonNegativeInt,
  breathabilityGsm24h: nullableNonNegativeInt,
  membrane: nullableShortText,
  antiPeeling: z.boolean().nullable(),
  properties: fabricPropertiesSchema,
});

export const fillPowerSchema = z.strictObject({
  value: z.number().int().positive(),
  unit: z.literal('FP'),
  qualifier: nullableShortText,
  testStandard: nullableShortText,
});

export const insulationTreatmentSchema = z.strictObject({
  hydrophobic: z.boolean().nullable(),
  dwr: z.boolean().nullable(),
});

export const insulationSchema = z.strictObject({
  name: z.string().min(1),
  nameType: z.enum(['brand_defined', 'generic']),
  nameOwner: z.string().min(1).nullable(),
  technicalName: nullableShortText,
  material: nullableShortText,
  fiberStructure: nullableShortText,
  composition: nullableShortText,
  downPercentage: z.number().min(0).max(100).nullable(),
  featherPercentage: z.number().min(0).max(100).nullable(),
  blendRatio: nullableShortText,
  remainingComposition: nullableShortText,
  weightGsm: nullablePositiveNumber,
  fillPower: fillPowerSchema.nullable(),
  treatment: insulationTreatmentSchema,
});

export const frontClosureSchema = z.strictObject({
  type: z.string().min(1),
  name: z.string().min(1),
  brand: z.string().min(1),
  twoWay: z.boolean(),
  lengthBySizeCm: z.record(z.string().min(1), z.number().positive()).nullable(),
});

export const includedAccessorySchema = z.strictObject({
  name: z.string().min(1),
  type: z.string().min(1),
  material: nullableShortText,
  included: z.boolean(),
});

export const product3dModeSchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  frame: z.number().int().nonnegative().nullable(),
  glbUrl: z.string().min(1),
  posterUrl: z.string().min(1),
  seasonalPosterUrl: nullableShortText,
  floorY: z.number().nullable(),
});

export const product3dHotspotSchema = z.strictObject({
  id: z.string().min(1),
  label: z.string().min(1),
  zoom: z.number().positive(),
  focusY: z.number(),
  description: z.string().min(1),
});

export const product3dAssetSchema = z.strictObject({
  status: z.enum(['published', 'source_only', 'none']),
  studioPageUrl: z.url().nullable(),
  comparisonPageUrl: z.url().nullable(),
  fullViewerUrl: z.url().nullable(),
  primaryGlbUrl: z.url().nullable(),
  usdzUrl: z.url().nullable(),
  baseSizeBaked: nullableShortText,
  proceduralSizeGrading: z
    .strictObject({
      enabled: z.boolean(),
      gradedSizes: z.array(z.string().min(1)),
      coordinateSystem: z.literal('Y-up-meters'),
      anchorCollarY: z.number().nullable(),
      anchorWristY: z.number().nullable(),
      parkaBackLengthsCm: z.array(z.number().positive()).nullable(),
      hoodHeightsCm: z.array(z.number().positive()).nullable(),
      hemWidthsCm: z.array(z.number().positive()).nullable(),
    })
    .nullable(),
  modes: z.array(product3dModeSchema),
  camera: z
    .strictObject({
      aspect: z.strictObject({
        width: z.number().int().positive(),
        height: z.number().int().positive(),
      }),
      fovDeg: z.number().positive(),
      target: z.tuple([z.number(), z.number(), z.number()]),
      distanceM: z.number().positive(),
      elevationDeg: z.number(),
      azimuthDeg: z.number(),
      exposure: z.number().positive(),
    })
    .nullable(),
  hotspots: z.array(product3dHotspotSchema),
  views: z.array(
    z.strictObject({
      label: z.string().min(1),
      azimuthDeg: z.number(),
    }),
  ),
  sourceMasterHint: nullableShortText,
});

export const measurementsCmSchema = z.strictObject({
  length: nullablePositiveNumber,
  chestFlatWidth: nullablePositiveNumber,
  sleeveFromCenterBack: nullablePositiveNumber,
  sleeveFromBody: nullablePositiveNumber,
  hemFlatWidth: nullablePositiveNumber,
  zipperLength: nullablePositiveNumber,
  hoodHeight: nullablePositiveNumber,
  backPocketHeight: nullablePositiveNumber,
  fullLengthWithHood: nullablePositiveNumber,
});

export const productCardVariantSchema = z.strictObject({
  shopifyVariantId: z.string().regex(/^gid:\/\/shopify\/ProductVariant\/\d+$/),
  numericVariantId: z.string().regex(/^\d+$/),
  sku: nullableShortText,
  skuAliases: z.array(z.string().min(1)),
  mpn: nullableShortText,
  gtin14: z.string().regex(/^\d{14}$/).nullable(),
  ean13: z.string().regex(/^\d{13}$/).nullable(),
  colorId: nullableShortText,
  publicSize: nullableShortText,
  supplierSizeLabel: nullableShortText,
  denominationLabel: nullableShortText,
  sizeSystem: z.enum(['EU']).nullable(),
  heightGuide: nullableShortText,
  weightG: nullablePositiveNumber,
  fillWeightG: nullablePositiveNumber,
  weightTolerancePercent: z.number().min(0).max(25).nullable(),
  measurementsCm: measurementsCmSchema,
  priceNok: z.number().positive(),
  compareAtPriceNok: nullablePositiveNumber,
  availability: z.enum(['in_stock', 'out_of_stock']),
  lifecycleStatus: z.enum(['active', 'discontinued', 'draft']),
  restockPlanned: z.boolean().nullable(),
  purchasable: z.boolean(),
  publicFeedEligible: z.boolean(),
  canonicalVariantUrl: z.url(),
  model3dVariantOverride: z
    .strictObject({
      glbUrl: z.url().nullable(),
      gradedSizeIndex: z.number().int().nonnegative().nullable(),
    })
    .nullable(),
});

export const productCardSchema = z.strictObject({
  schemaVersion: z.literal('2026-12-19'),
  identity: z.strictObject({
    shopifyProductId: z.string().regex(/^gid:\/\/shopify\/Product\/\d+$/),
    productGroupId: z.string().regex(/^\d+$/),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    name: z.string().min(1),
    subtitle: nullableShortText,
    modelNumber: nullableShortText,
    productKind: z.enum(['apparel', 'accessory', 'digital_gift_card']),
    catalogStatus: z.enum(['active', 'draft', 'archived']),
    storefrontVisible: z.boolean(),
    gender: z.enum(['unisex']).nullable(),
    ageGroup: z.enum(['adult']).nullable(),
    adultContent: z.boolean(),
    fit: z.enum(['oversized', 'spacious_unisex']).nullable(),
    sleeveLengthType: z.enum(['long']).nullable(),
    sizeSystem: z.enum(['EU']).nullable(),
    countryOfOrigin: z.enum(['CN']).nullable(),
    countryOfOriginName: nullableShortText,
  }),
  brand: z.strictObject({
    name: z.literal('Utekos'),
    owner: z.strictObject({
      legalName: z.literal('KELC AS'),
      organizationNumber: z.literal('925820393'),
      country: z.literal('NO'),
    }),
    trademark: z.strictObject({
      registrationNumber: z.literal('342407'),
      applicationNumber: z.literal('202014713'),
      jurisdiction: z.literal('NO'),
      niceClasses: z.tuple([z.literal(22), z.literal(24), z.literal(35)]),
    }),
  }),
  taxonomy: z.strictObject({
    googleProductCategoryId: nullableShortText,
    googleProductCategoryPath: nullableShortText,
    fbProductCategoryId: nullableShortText,
    pinterestCategoryId: nullableShortText,
    productType: nullableShortText,
    storefrontCategories: z.array(z.string().min(1)),
  }),
  materials: z.strictObject({
    outer: fabricLayerSchema.nullable(),
    lining: fabricLayerSchema.nullable(),
    insulation: insulationSchema.nullable(),
    cuffs: z
      .strictObject({
        material: nullableShortText,
      })
      .nullable(),
  }),
  construction: z.strictObject({
    concept: z.enum(['3-in-1', 'weatherproof-robe', 'compression-bag']).nullable(),
    modes: z.array(z.string().min(1)),
    frontClosure: frontClosureSchema.nullable(),
    hood: z
      .strictObject({
        insulated: z.boolean().nullable(),
        adjustable: z.boolean(),
        helmetOrBeanieSpace: z.boolean().nullable(),
      })
      .nullable(),
    cuffs: z
      .strictObject({
        elastic: z.boolean(),
        thumbholes: z.boolean(),
        velcroAdjustable: z.boolean(),
      })
      .nullable(),
    pockets: z.array(z.string().min(1)),
    hemAndSplits: z.array(z.string().min(1)),
    reflectiveDetails: z.boolean(),
    includedAccessories: z.array(includedAccessorySchema),
    compressionStraps: z.number().int().positive().nullable(),
  }),
  care: z.strictObject({
    machineWashable: z.boolean().nullable(),
    washTemperatureC: z.number().int().positive().nullable(),
    detergentNote: nullableShortText,
    tumbleDry: z.boolean().nullable(),
    dryingMethod: nullableShortText,
    iron: z.boolean().nullable(),
    bleach: z.boolean().nullable(),
    storageNote: nullableShortText,
  }),
  colorways: z.array(
    z.strictObject({
      id: z.string().min(1),
      name: z.string().min(1),
      pantoneCode: nullableShortText,
      hex: nullableShortText,
      rgb: nullableShortText,
      colorSheetUrl: nullableShortText,
    }),
  ),
  media: z.strictObject({
    featuredImageUrl: z.url().nullable(),
    galleryUrls: z.array(z.url()),
    lifestyleUrls: z.array(z.url()),
    socialOgImageByColor: z.record(
      z.string().min(1),
      z.strictObject({
        url: z.url(),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        type: z.string().min(1),
      }),
    ),
    videosBySize: z.record(
      z.string().min(1),
      z.strictObject({
        url: z.string().min(1),
        posterUrl: z.string().min(1),
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        title: z.string().min(1),
      }),
    ),
  }),
  model3d: product3dAssetSchema.nullable(),
  pricing: z.strictObject({
    currency: z.literal('NOK'),
    regularPrice: nullablePositiveNumber,
    salePrice: nullablePositiveNumber,
    isTaxable: z.boolean(),
  }),
  shipping: z.strictObject({
    requiresShipping: z.boolean(),
    currency: z.literal('NOK'),
    freeShippingThresholdNok: nullablePositiveNumber,
    standardCostNok: z.number().nonnegative(),
    effectiveCostForSingleUnitNok: z.number().nonnegative(),
    freeShippingOnSingleUnit: z.boolean(),
    estimatedDeliveryDays: z
      .strictObject({
        minimum: z.number().int().positive(),
        maximum: z.number().int().positive(),
      })
      .nullable(),
    sourceNote: nullableShortText,
  }),
  exchangePolicy: z.strictObject({
    sizeExchange: z.boolean(),
    freeSizeExchange: z.boolean(),
    sizeExchangeCost: z.number().nonnegative(),
    currency: z.literal('NOK'),
  }),
  returnPolicy: z.strictObject({
    returnsAccepted: z.boolean(),
    returnWindowDays: z.number().int().nonnegative(),
    seasonalHolidayOverride: z
      .strictObject({
        startDate: z.string().min(1),
        endDate: z.string().min(1),
        days: z.number().int().positive(),
      })
      .nullable(),
    returnWindowStartsFrom: z.literal('delivery'),
    returnShippingPaidBy: z.enum(['customer', 'merchant', 'none']),
    conditions: z.strictObject({
      originalConditionRequired: z.boolean(),
      originalTagsRequired: z.boolean(),
      odorFreeRequired: z.boolean(),
    }),
  }),
  reviews: z.strictObject({
    provider: z.literal('Judge.me'),
    aggregateRating: z
      .strictObject({
        ratingValue: z.number().min(1).max(5),
        bestRating: z.literal(5),
        worstRating: z.number().int().min(1).max(5),
        reviewCount: z.number().int().nonnegative().nullable(),
      })
      .nullable(),
    verifiedReviews: z.boolean().nullable(),
  }),
  variants: z.array(productCardVariantSchema).min(1),
  channelEligibility: z.strictObject({
    storefront: z.boolean(),
    googleMerchant: z.boolean(),
    klarnaSearch: z.boolean(),
    openAiProductFeed: z.boolean(),
    metaCatalog: z.boolean(),
    microsoftMerchant: z.boolean(),
    pinterestCatalog: z.boolean(),
    snapchatCatalog: z.boolean(),
    llmsTxt: z.boolean(),
    jsonLd: z.boolean(),
  }),
  links: z.strictObject({
    product: z.url(),
    sizeGuide: z.url().nullable(),
    shippingAndReturns: z.url(),
    knowledgeArticles: z.array(
      z.strictObject({
        slug: z.string().min(1),
        url: z.url(),
      }),
    ),
    relatedAccessoryHandles: z.array(z.string().min(1)),
  }),
  internalPrivate: z.strictObject({
    visibility: z.literal('private'),
    costPerItemNokExVat: z.number().nonnegative().nullable(),
    poasEligible: z.boolean(),
    missingBeforeFinalLock: z.array(z.string().min(1)),
  }),
});

export const nonPublicRegistryEntrySchema = z.strictObject({
  shopifyProductId: z.string().regex(/^gid:\/\/shopify\/Product\/\d+$/),
  id: z.string().regex(/^\d+$/),
  name: z.string().min(1),
  slug: z.string().min(1),
  status: z.enum(['draft', 'archived']),
});

export const productCardCatalogSchema = z.strictObject({
  schemaVersion: z.literal('2026-12-19'),
  activeProducts: z.array(productCardSchema).min(1),
  nonPublicRegistry: z.array(nonPublicRegistryEntrySchema),
});

export type ProductCard = z.infer<typeof productCardSchema>;
export type ProductCardCatalog = z.infer<typeof productCardCatalogSchema>;
export type PublicProductCard = Omit<ProductCard, 'internalPrivate'>;

/**
 * Strips private cost/gap metadata and filters out discontinued/non-public variants
 * (such as retired Comfyrobe M `43959919083768`) before exposing a card to public UI,
 * JSON-LD or feed serializers.
 */
export function toPublicProductCard(card: ProductCard): PublicProductCard {
  const { internalPrivate: _private, ...rest } = card;
  return {
    ...rest,
    variants: rest.variants.filter((variant) => variant.lifecycleStatus === 'active' && variant.publicFeedEligible),
  };
}
