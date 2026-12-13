// Retain original encoding and case for every other query parameter.
export function withoutOpenAiAdsReference(href: string) {
  try {
    const url = new URL(href)
    if (!url.searchParams.has('oppref')) return href
    const remaining = url.search.slice(1).split('&').filter(part =>
      !new URLSearchParams(part).has('oppref')
    )
    url.search = remaining.some(Boolean) ? remaining.join('&') : ''
    return url.href
  } catch {
    return href
  }
}
