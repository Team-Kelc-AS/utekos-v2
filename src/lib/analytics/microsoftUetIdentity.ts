import * as z from '@/lib/validation/zodMini'

export const MICROSOFT_GUID_OR_HEX32_PATTERN =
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

/**
 * Extracts the primary 32-hex / GUID token from bat.js `_uetvid` / `_uetsid`
 * cookies, which may append pipe-delimited metadata (`<id>|1|<ts>|...`).
 */
export function extractMicrosoftUetCookieToken(
  raw: string | undefined
): string | undefined {
  const firstSegment = raw?.split('|')[0]?.trim()
  if (!firstSegment) return undefined
  return parseMicrosoftGuidOrHex32(firstSegment)
}

/**
 * Parses bat.js `_uetmsclkid` cookie values (`_uet<32hex>` or `<32hex>`,
 * optionally followed by `|<metadata>`) into a clean Microsoft `msclkid`.
 */
export function parseMicrosoftUetMsclkidCookie(
  raw: string | undefined
): string | undefined {
  const firstSegment = raw?.split('|')[0]?.trim()
  if (!firstSegment) return undefined
  const stripped = firstSegment.replace(/^_uet/i, '')
  return parseMicrosoftGuidOrHex32(stripped)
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

  const uetVisitor = extractMicrosoftUetCookieToken(
    source.browser_id?.uet_visitor
  )
  if (uetVisitor) {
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

export function readMicrosoftClickFromUrl(params: URLSearchParams) {
  for (const key of ['msclkid', 'backup_msclkid']) {
    const values = params.getAll(key)
    if (values.length !== 1) continue
    const id = parseMicrosoftGuidOrHex32(values[0])
    if (id) return id
  }
  return undefined
}
