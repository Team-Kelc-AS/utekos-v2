// Local to one document. Only the qualifying action is reported, never the
// sequence state or the product identifier used for the comparison.
type Step = {
  event_name: string
  event_time: string
  page_view_id?: string | undefined
  page_url?: string | undefined
  consent: { analytics: string; marketing: string }
}

export function guideSequence() {
  const pages = new Map<string, { product?: string; grant?: string; opened?: number; blocked?: boolean }>()
  return (event: Step, product?: string): boolean => {
    const { page_view_id: page, event_name: name, consent } = event
    if (!page || !event.page_url || !new URL(event.page_url).pathname.startsWith('/produkter/')) return false
    const state = pages.get(page)
    if (state?.blocked) return false
    const grant = consent.analytics + ':' + consent.marketing
    if (['view_cart', 'add_to_cart', 'remove_from_cart', 'begin_checkout'].includes(name)) {
      pages.set(page, { blocked: true })
    } else if (name === 'size_guide_view' && product &&
        (consent.analytics === 'granted' || consent.marketing === 'granted')) {
      pages.set(page, { product, grant, opened: Date.parse(event.event_time) })
    } else if (name === 'variant_select' && product && product === state?.product &&
        grant === state.grant && state.opened !== undefined && Date.parse(event.event_time) >= state.opened) {
      pages.set(page, { blocked: true })
      return true
    } else if (state && grant !== state.grant) {
      pages.delete(page)
    }
    if (pages.size > 64) pages.delete(pages.keys().next().value!)
    return false
  }
}
