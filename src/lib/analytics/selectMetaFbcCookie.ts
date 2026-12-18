import { extractFbclidFromFbc } from './extractFbclidFromFbc'

const fbcPattern = /^fb\.\d+\.\d{13}\.[^;\s]+$/
const MAX_CLOCK_SKEW_MS = 5 * 60 * 1000

/**
 * Select the canonical `_fbc` cookie value across cookie scopes.
 * Within one click, retain the earliest observed timestamp so an SDK suffix
 * rewrite never advances click time. Across distinct clicks (for example a
 * stale host-only cookie alongside a newer `.utekos.no` cookie), select the
 * strictly newest valid click by embedded timestamp — never by cookie order.
 */
export function selectMetaFbcCookie(
  values: readonly string[],
  observedFbclid?: string,
  nowMs = Date.now()
): string | undefined {
  const byClick = new Map<string, { value: string; createdAtMs: number }>()

  for (const value of new Set(values)) {
    if (
      value.length > 3800 ||
      encodeURIComponent(value).length > 3800 ||
      !fbcPattern.test(value)
    ) {
      continue
    }
    const click = extractFbclidFromFbc(value)
    if (!click || (observedFbclid && click !== observedFbclid)) continue
    const createdAtMs = Number(value.split('.')[2])
    if (
      !Number.isSafeInteger(createdAtMs) ||
      createdAtMs <= 0 ||
      createdAtMs > nowMs + MAX_CLOCK_SKEW_MS
    ) {
      continue
    }
    const existing = byClick.get(click)
    if (
      !existing ||
      createdAtMs < existing.createdAtMs ||
      (createdAtMs === existing.createdAtMs &&
        (value.length > existing.value.length ||
          (value.length === existing.value.length &&
            value.localeCompare(existing.value) < 0)))
    ) {
      byClick.set(click, { value, createdAtMs })
    }
  }

  const representatives = [...byClick.values()].sort(
    (left, right) => right.createdAtMs - left.createdAtMs
  )
  const newest = representatives[0]
  if (!newest) return undefined
  // Two distinct clicks sharing the exact same millisecond cannot be ordered.
  if (
    representatives.length > 1 &&
    representatives[1]!.createdAtMs === newest.createdAtMs
  ) {
    return undefined
  }
  return newest.value
}
