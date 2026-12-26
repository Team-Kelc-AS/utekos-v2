import * as z from '@/lib/validation/zodMini'
import { canonicalEventEnvelopeSchema } from './canonicalEventEnvelope'

export const canonicalSizeGuideToVariantCustomDataSchema =
  z.strictObject({
    guide_id: z.literal('product-size-guide')
  })

export const canonicalSizeGuideToVariantSchema = z.strictObject({
  ...canonicalEventEnvelopeSchema.shape,
  event_name: z.literal('size_guide_to_variant'),
  source: z.literal('web'),
  page_url: z.string().check(z.url()),
  referrer_url: z.optional(z.string().check(z.url())),
  page_title: z.string().check(z.minLength(1)),
  page_view_id: z.string().check(z.uuid()),
  custom_data: canonicalSizeGuideToVariantCustomDataSchema
})

export type CanonicalSizeGuideToVariant = z.infer<
  typeof canonicalSizeGuideToVariantSchema
>
