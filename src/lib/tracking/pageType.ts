import { categories } from '@/lib/catalog/categories'

export type PageType =
  | 'home'
  | 'product'
  | 'product_list'
  | 'category'
  | 'campaign'
  | 'guide'
  | 'help'
  | 'dealer'
  | 'other'

const sections: Readonly<Record<string, PageType>> = {
  kampanje: 'campaign',
  kampanjer: 'campaign',
  gavebevis: 'campaign',
  uteguiden: 'guide',
  magasinet: 'guide',
  gaveguide: 'guide',
  handlehjelp: 'help',
  'frakt-og-retur': 'help',
  kontaktskjema: 'help',
  forhandlere: 'dealer',
  'bli-forhandler': 'dealer'
}

function pathSegments(pageUrl: unknown): string[] | null {
  if (typeof pageUrl !== 'string' || !URL.canParse(pageUrl)) return null
  return new URL(pageUrl).pathname.split('/').filter(Boolean)
}

const isProductSection = (section: string | undefined) =>
  section === 'produkter' || section === 'products'

/** The kind of page an event happened on. Never the address itself. */
export function pageTypeFromUrl(pageUrl: unknown): PageType | undefined {
  const segments = pathSegments(pageUrl)
  if (!segments) return undefined
  const [section, page] = segments
  if (!section) return 'home'
  if (isProductSection(section)) {
    if (!page) return 'product_list'
    return Object.hasOwn(categories, page) ? 'category' : 'product'
  }
  return Object.hasOwn(sections, section) ? sections[section] : 'other'
}

/** For product events whose payload has no product name of its own. */
export function productHandleFromUrl(pageUrl: unknown): string | undefined {
  return pageTypeFromUrl(pageUrl) === 'product' ?
      pathSegments(pageUrl)?.[1]
    : undefined
}
