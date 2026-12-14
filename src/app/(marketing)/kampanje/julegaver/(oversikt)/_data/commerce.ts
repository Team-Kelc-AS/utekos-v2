import 'server-only'

import { cacheLife, cacheTag } from 'next/cache'

import type { CanonicalCommerceValue } from '@/lib/analytics/canonicalCommerceItem'
import { publicVariants, resolveVariant } from '@/lib/products/variants'
import { productCommerce } from '@/lib/shopify/commerce'
import { getProduct } from '@/lib/shopify/getProduct'

export type CampaignCommerce = {
  /** Varianten produktsiden viser uten valg i adressen. */
  defaultVariantId: string
  variants: Record<string, CanonicalCommerceValue>
}

async function readCampaignCommerce(
  handle: string
): Promise<CampaignCommerce | null> {
  'use cache'

  // Eksplisitt levetid: kampanjesiden skal forbli statisk selv om
  // produktoppslaget under har kortere levetid.
  cacheLife({ stale: 300, revalidate: 300, expire: 3600 })
  cacheTag('shopify:products', `shopify:product:${handle}`)

  const product = await getProduct(handle)
  const fallback = product && resolveVariant(product)
  if (!product || !fallback) return null

  return {
    defaultVariantId: fallback.id,
    variants: Object.fromEntries(
      publicVariants(product).map(variant => [
        variant.id,
        productCommerce(product, variant),
      ])
    ),
  }
}

/**
 * Sporingsverdier for kampanjens produkter, med samme priser, avgifter og
 * ID-er som produktsidene sender. Uten svar fra Shopify vises siden som før,
 * bare uten produkthendelser, til neste oppfriskning.
 */
export async function getCampaignCommerce(handle: string) {
  try {
    return await readCampaignCommerce(handle)
  } catch (error) {
    console.error('campaign_commerce_unavailable', handle, error)
    return null
  }
}
