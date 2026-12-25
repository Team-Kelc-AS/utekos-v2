import { slugifyVariantOption } from '@/lib/products/slugifyVariantOption'

export const TECH_DOWN_SLEEVE_GUIDE =
  'Mål fra hettesømmen midt bak i nakken, over skulderen og langs ermet til ytterkanten av mansjetten.'

export const TECH_DOWN_MEASURING_GUIDE =
  `Legg plagget flatt i full lengde. Mål lengden langs ryggen og bredden fra armhule til armhule. ${TECH_DOWN_SLEEVE_GUIDE}`

// Utekos' plaggmål 2. desember 2026. A5, 2 × A1 og A3 i centimeter.
export const TECH_DOWN_SIZES = [
  {
    size: 'Liten',
    id: 'liten',
    sizeCode: 'S',
    public: true,
    aliases: ['small', 's'],
    minHeight: 155,
    heightGuide: '155–165 cm',
    fitGuidance: [
      'Du er mellom 155–165 cm og ønsker en romslig passform.',
      'Du ligger i øvre sjiktet (mot 165 cm) og ønsker en mer kroppsnær passform.'
    ],
    measurements: {
      length: '152 cm',
      chest: '54 cm',
      armCenter: '83 cm'
    }
  },
  {
    size: 'Middels',
    id: 'middels',
    sizeCode: 'M',
    public: true,
    aliases: ['medium', 'm'],
    minHeight: 165,
    heightGuide: '165–175 cm',
    fitGuidance: [
      'Du er mellom 165–175 cm og ønsker en romslig passform.',
      'Du ligger i øvre sjiktet (mot 175 cm) og ønsker en mer kroppsnær passform.'
    ],
    measurements: {
      length: '160 cm',
      chest: '56 cm',
      armCenter: '89 cm'
    }
  },
  {
    size: 'Stor',
    id: 'stor',
    sizeCode: 'L',
    public: true,
    aliases: ['large', 'l'],
    minHeight: 175,
    heightGuide: '175–185 cm',
    fitGuidance: [
      'Du er mellom 175–185 cm og ønsker romslighet.',
      'Du ligger i øvre sjiktet (mot 185 cm) og ønsker en mer kroppsnær passform.'
    ],
    measurements: {
      length: '162 cm',
      chest: '58 cm',
      armCenter: '92 cm'
    }
  },
  {
    size: 'Større',
    id: 'storre',
    sizeCode: 'XL',
    public: true,
    aliases: ['ekstra stor', 'extra large', 'xl'],
    minHeight: 185,
    heightGuide: '185 cm og høyere',
    fitGuidance: [
      'Du er over 185 cm.',
      'Du er lavere, men kraftig bygget og ønsker ekstra romslighet.'
    ],
    measurements: {
      length: '170 cm',
      chest: '64 cm',
      armCenter: '96 cm'
    }
  }
] as const

// 419 av 837 solgte plagg etter returer, oktober 2025 til 25. desember 2026 (ShopifyQL, net_items_sold).
// Også mest solgt de siste 90 dagene: 79 mot 67 for Stor.
export const TECH_DOWN_BESTSELLING_SIZE = 'Middels'

export type TechDownSize =
  (typeof TECH_DOWN_SIZES)[number]['size']

export const TECH_DOWN_PUBLIC_SIZE_DEFINITIONS =
  TECH_DOWN_SIZES.filter(size => size.public)
export type PublicTechDownSizeDefinition =
  (typeof TECH_DOWN_PUBLIC_SIZE_DEFINITIONS)[number]
export type PublicTechDownSize =
  PublicTechDownSizeDefinition['size']

export const TECH_DOWN_PUBLIC_SIZES =
  TECH_DOWN_PUBLIC_SIZE_DEFINITIONS.map(size => size.size)
export const TECH_DOWN_HIDDEN_SIZES = TECH_DOWN_SIZES.filter(
  size => !size.public
).map(size => size.size)

export const TECH_DOWN_SIZE_VALUE_MAP: Readonly<
  Record<string, TechDownSize>
> = Object.fromEntries(
  TECH_DOWN_SIZES.flatMap(size =>
    [size.id, ...size.aliases].map(alias => [alias, size.size])
  )
)

export function resolveTechDownSizeValue(
  rawValue: string
): TechDownSize | null {
  return (
    TECH_DOWN_SIZE_VALUE_MAP[
      slugifyVariantOption(rawValue).replaceAll('-', ' ')
    ] ?? null
  )
}

const measurementLabels = {
  length: 'Lengde',
  chest: 'Bryst',
  armCenter: 'Ermelengde'
} as const satisfies Record<
  keyof PublicTechDownSizeDefinition['measurements'],
  string
>

export const TECH_DOWN_MEASUREMENT_COLUMNS = (
  Object.entries(measurementLabels) as [
    keyof typeof measurementLabels,
    (typeof measurementLabels)[keyof typeof measurementLabels]
  ][]
).map(([key, label]) => ({ key, label }))

/** One row per measurement — used by text/NBCC facts. */
export const TECH_DOWN_MEASUREMENT_ROWS = Object.entries(
  measurementLabels
).map(([key, measurement]) => ({
  measurement,
  values: TECH_DOWN_PUBLIC_SIZE_DEFINITIONS.map(
    size =>
      size.measurements[key as keyof typeof measurementLabels]
  )
}))

/** One row per size — used by visible size charts. */
export const TECH_DOWN_SIZE_ROWS =
  TECH_DOWN_PUBLIC_SIZE_DEFINITIONS.map(size => ({
    size: size.size,
    values: TECH_DOWN_MEASUREMENT_COLUMNS.map(
      column => size.measurements[column.key]
    )
  }))
