export const choiceChange = 'utekos:openai-choice'
export const pixelConfigured = process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ENABLED === 'true' &&
  process.env.NEXT_PUBLIC_VERCEL_ENV === 'production' &&
  process.env.NEXT_PUBLIC_OPENAI_ADS_CHOICE_ENABLED === 'true' &&
  Boolean(process.env.NEXT_PUBLIC_OPENAI_ADS_PIXEL_ID?.trim())

export const actions = ['interact_with_accordion', 'size_guide_view', 'size_selected'] as const
export type ProductAction = typeof actions[number]

const prefix = '__Host-utekos_oa_'
const flags = [...actions, 'lead']
const duration = 30 * 86400 * 1000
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

export function choice() {
  const value = read('choice')
  return value === 'yes' || value === 'no' ? value : ''
}

export function pixelGrant() {
  if (choice() !== 'yes') return
  const match = /^(\d{13})\.([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/.exec(read('pixel') ?? '')
  if (!match) return
  const expires = Number(match[1]) + duration
  if (expires > Date.now()) return { expires, leadId: match[2] }
}

export function withdrawPixel() {
  forgetPendingSize()
  for (const name of [...flags, 'pixel']) {
    document.cookie = prefix + name + '=; Max-Age=0; Path=/; Secure; SameSite=Lax'
  }
  for (const name of ['__oppref', '__obref']) {
    document.cookie = name + '=; Max-Age=0; Path=/; Secure'
    document.cookie = name + '=; Max-Age=0; Path=/; Secure; Domain=utekos.no'
  }
  window.dispatchEvent(new Event(choiceChange))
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
