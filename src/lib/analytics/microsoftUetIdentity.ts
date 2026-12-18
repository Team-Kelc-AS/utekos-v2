import * as z from '@/lib/validation/zodMini'

const MICROSOFT_GUID_OR_HEX32_PATTERN =
  /^(?:[0-9a-f]{32}|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i
const guidOrHex32Schema = z
  .string()
  .check(z.regex(MICROSOFT_GUID_OR_HEX32_PATTERN))
const anonymousExternalIdSchema = z
  .string()
  .check(z.regex(/^anon_([0-9a-f-]{36})$/i))

type MicrosoftIdentitySource = {
  browser_id?: Record<string, string> | undefined
  external_id?: string | undefined
}

function parseMicrosoftGuidOrHex32(value: string | undefined) {
  const trimmed = value?.trim()
  if (!trimmed) return undefined
  const parsed = guidOrHex32Schema.safeParse(trimmed)
  return parsed.success ? parsed.data : undefined
}

export function findMicrosoftUetAnonymousId(
  source: MicrosoftIdentitySource
) {
  const explicit =
    parseMicrosoftGuidOrHex32(source.browser_id?.microsoft_vid) ??
    parseMicrosoftGuidOrHex32(
      source.browser_id?.microsoft_anonymous_id
    )

  if (explicit) return explicit

  const externalId = anonymousExternalIdSchema.safeParse(
    source.external_id
  )

  if (externalId.success) {
    return parseMicrosoftGuidOrHex32(
      externalId.data.slice('anon_'.length)
    )
  }

  const uetVisitor = source.browser_id?.uet_visitor?.trim()
  if (uetVisitor && /^[0-9a-f]{32}$/i.test(uetVisitor)) {
    return uetVisitor
  }

  return undefined
}

export function findMicrosoftUetExternalId(
  source: MicrosoftIdentitySource
) {
  const externalId = source.external_id?.trim()

  if (!externalId) return undefined
  if (anonymousExternalIdSchema.safeParse(externalId).success) {
    return undefined
  }

  return externalId
}
