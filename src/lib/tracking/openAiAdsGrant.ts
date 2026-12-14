export const choiceChange = 'utekos:openai-choice'
// OpenAI measurement follows the same tracking authorization as the other
// advertising providers. OpenAI recommends measuring every visit, not only
// visits that arrive with an oppref, so no ad-specific choice gates the Pixel.
export const pixelConfigured = process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_VERCEL_ENV === 'production' &&
  Boolean(process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID?.trim())

export const actions = ['interact_with_accordion', 'size_guide_view', 'size_selected'] as const
export type ProductAction = typeof actions[number]

const prefix = '__Host-utekos_oa_'
const flags = [...actions, 'lead']
const duration = 30 * 86400 * 1000
const tokenPattern = /^(\d{13})\.([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/
export const pendingSizeKey = 'utekos:oa:pending-size'

export function forgetPendingSize() {
  try {
    sessionStorage.removeItem(pendingSizeKey)
  } catch {
    // The browser may block session storage independently of cookies.
  }
}

function read(name: string) {
  const key = prefix + name + '='
  return document.cookie.split('; ').find(part => part.startsWith(key))?.slice(key.length)
}

// A random first-party measurement window. It scopes the three-action interest
// event to one browser for 30 days and carries no click or customer identity.
export function pixelGrant() {
  const match = tokenPattern.exec(read('browser') ?? '')
  if (!match) return
  const expires = Number(match[1]) + duration
  if (expires > Date.now()) return { expires, leadId: match[2] }
}

export function ensurePixelGrant() {
  const current = pixelGrant()
  if (current) return current
  const now = Date.now()
  document.cookie = prefix + 'browser=' + now + '.' + crypto.randomUUID() + '; Expires=' +
    new Date(now + duration).toUTCString() + '; Path=/; Secure; SameSite=Lax'
  for (const name of flags) {
    document.cookie = prefix + name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax'
  }
  return pixelGrant()
}

// Independent flags avoid overwriting a different action in another tab.
// Concurrent completions share a single event_id for provider deduplication.
export function completeAction(action: ProductAction) {
  const grant = pixelGrant()
  if (!grant || read('lead') === grant.leadId) return
  const mark = (name: string) => {
    document.cookie = prefix + name + '=' + grant.leadId + '; Expires=' +
      new Date(grant.expires).toUTCString() + '; Path=/; Secure; SameSite=Lax'
  }
  mark(action)
  if (actions.every(name => read(name) === grant.leadId) && pixelGrant()?.leadId === grant.leadId) {
    mark('lead')
    if (read('lead') === grant.leadId) return grant.leadId
  }
}
