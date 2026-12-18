import {
  ParamBuilder,
  PlainDataObject,
  type CookieSettings,
  type Cookies,
  type QueryParams
} from 'capi-param-builder-nodejs'
import {
  metaParameterContextResponseSchema,
  type MetaParameterContextRequest,
  type MetaParameterContextResponse
} from '../metaParameterContextContract'
import {
  isValidMetaFbclid,
  readObservedMetaFbclid
} from '../metaFbclid'

const META_COOKIE_DOMAINS = ['utekos.no', 'localhost'] as const

export type ProcessMetaParameterContextInput = {
  clientIpAddress?: string
  cookies: Cookies
  payload: MetaParameterContextRequest
}

export type ProcessedMetaParameterContext = {
  clientIpAddress?: string
  cookiesToSet: CookieSettings[]
  identifiers: MetaParameterContextResponse
}

function readRawUrlFbclidCandidate(pageUrl: URL): string | undefined {
  const match = /[?&]fbclid(?:=([^&#]*)|(?=[&#]|$))/.exec(pageUrl.search)
  if (!match) return undefined
  return new URLSearchParams(`fbclid=${match[1] ?? ''}`).get('fbclid') ?? undefined
}

function mapQueryParameters(
  pageUrl: URL,
  fbclid: string | undefined
): QueryParams {
  const queryParameters = Object.fromEntries(
    pageUrl.searchParams.entries()
  )
  if (fbclid) queryParameters.fbclid = fbclid
  else delete queryParameters.fbclid

  return queryParameters
}

export function processMetaParameterContext(
  input: ProcessMetaParameterContextInput
): ProcessedMetaParameterContext {
  const pageUrl = new URL(input.payload.page_url)
  const observedUrlClick = readObservedMetaFbclid(pageUrl.href)
  const urlFbclid = observedUrlClick.value
  const invalidUrlClickMatchesFallback =
    observedUrlClick.invalid &&
    readRawUrlFbclidCandidate(pageUrl) === input.payload.fbclid
  if (!urlFbclid) pageUrl.searchParams.delete('fbclid')
  const fallbackFbclid =
    isValidMetaFbclid(input.payload.fbclid) &&
    !invalidUrlClickMatchesFallback ?
      input.payload.fbclid
    : undefined
  const fbclid = urlFbclid ?? fallbackFbclid
  let referrerForBuilder = input.payload.referrer_url ?? null
  if (referrerForBuilder) {
    try {
      const referrerUrl = new URL(referrerForBuilder)
      if (readObservedMetaFbclid(referrerUrl.href).invalid) {
        referrerUrl.searchParams.delete('fbclid')
        referrerForBuilder = referrerUrl.toString()
      }
    } catch {
      referrerForBuilder = null
    }
  }
  const builder = new ParamBuilder([...META_COOKIE_DOMAINS])
  const context = new PlainDataObject(
    pageUrl.host,
    mapQueryParameters(pageUrl, fbclid),
    input.cookies,
    referrerForBuilder,
    null,
    input.clientIpAddress ?? null,
    pageUrl.protocol.slice(0, -1),
    `${pageUrl.pathname}${pageUrl.search}`
  )

  const cookiesToSet = builder.processRequestFromContext(context)
  const identifiers = metaParameterContextResponseSchema.parse({
    ...(builder.getFbc() ? { fbc: builder.getFbc() } : {}),
    fbp: builder.getFbp()
  })

  const clientIpAddress = builder.getClientIpAddress()
  return {
    ...(clientIpAddress ? { clientIpAddress } : {}),
    cookiesToSet,
    identifiers
  }
}
