import { isValidMetaFbclid, readObservedMetaFbclid } from './metaFbclid'

const CLICK_ID_SESSION_KEY = 'utekos_click_ids'
const CLICK_ID_LOCAL_KEY = 'utekos_click_ids_v1'
const CLICK_ID_LOCAL_TTL_MS = 90 * 24 * 60 * 60 * 1000
const SNAPCHAT_TEST_CLICK_SESSION_KEY = 'utekos_snap_test_click'

export const CLICK_ID_PARAMETERS = [
  'epik',
  'fbclid',
  'msclkid',
  'sc_click_id',
  'ttclid',
  'twclid',
] as const

export const SNAPCHAT_CLICK_ID_QUERY_PARAMETER = 'ScCid'
// Snap Ads Manager previews land with ScTestModeId beside ScCid. Such a click
// may follow the events of the visit, but is kept out of the 90-day record so
// a preview does not attribute the browser's later visits.
export const SNAPCHAT_TEST_MODE_QUERY_PARAMETER = 'ScTestModeId'
let ephemeralSnapchatClickId: string | undefined
let testModeSnapchatClickId: string | undefined

type StorageLike = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem?(key: string): void
}

type DurableClickIdRecord = {
  identifiers: Record<string, string>
  updatedAt: string
}

function readClickIdsFromSearchParams(
  searchParams: URLSearchParams
): Record<string, string> {
  const identifiers: Record<string, string> = {}

  for (const parameter of CLICK_ID_PARAMETERS) {
    if (parameter === 'sc_click_id') continue
    if (parameter === 'fbclid') continue
    const value = searchParams.get(parameter)?.trim()
    if (value) identifiers[parameter] = value
  }

  if (!identifiers.msclkid) {
    const backup = searchParams.get('backup_msclkid')?.trim()
    if (backup && /^[a-fA-F0-9]{32}$/.test(backup.replace(/-/g, ''))) {
      identifiers.msclkid = backup
    }
  }

  const snapchatClickId = searchParams.get(
    SNAPCHAT_CLICK_ID_QUERY_PARAMETER
  )
  if (snapchatClickId) {
    // ScCid is an opaque provider identifier. Preserve it byte-for-byte.
    identifiers.sc_click_id = snapchatClickId
    ephemeralSnapchatClickId = snapchatClickId
    if (searchParams.has(SNAPCHAT_TEST_MODE_QUERY_PARAMETER)) {
      testModeSnapchatClickId = snapchatClickId
    }
  }

  return identifiers
}

function sanitizeClickIds(
  parsed: unknown
): Record<string, string> {
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    Array.isArray(parsed)
  ) {
    return {}
  }

  const identifiers: Record<string, string> = {}

  for (const parameter of CLICK_ID_PARAMETERS) {
    const value = (parsed as Record<string, unknown>)[parameter]
    if (typeof value !== 'string') continue
    if (parameter === 'fbclid') {
      if (isValidMetaFbclid(value)) identifiers[parameter] = value
      continue
    }

    if (parameter === 'sc_click_id' && value.length > 0) {
      identifiers[parameter] = value
    } else if (value.trim()) {
      identifiers[parameter] = value.trim()
    }
  }

  return identifiers
}

function hasInvalidStoredMetaClick(parsed: unknown): boolean {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false
  const value = (parsed as Record<string, unknown>).fbclid
  return value !== undefined &&
    (typeof value !== 'string' || !isValidMetaFbclid(value))
}

function repairStoredClickIds(
  storage: StorageLike,
  key: string,
  identifiers: Record<string, string>,
  updatedAt?: string
) {
  try {
    if (Object.keys(identifiers).length === 0) storage.removeItem?.(key)
    else storage.setItem(key, JSON.stringify(updatedAt ? { identifiers, updatedAt } : identifiers))
  } catch {
    // Privacy-mode storage can reject writes after a successful read.
  }
}

function readPersistedClickIds(
  storage: StorageLike | undefined,
  key: string
): Record<string, string> {
  if (!storage) return {}

  try {
    const raw = storage.getItem(key)
    if (!raw) return {}

    const parsed: unknown = JSON.parse(raw)
    const identifiers = sanitizeClickIds(parsed)
    if (hasInvalidStoredMetaClick(parsed)) repairStoredClickIds(storage, key, identifiers)
    return identifiers
  } catch {
    return {}
  }
}

function readDurableClickIds(
  storage: StorageLike | undefined,
  nowMs: number
): Record<string, string> {
  if (!storage) return {}

  try {
    const raw = storage.getItem(CLICK_ID_LOCAL_KEY)
    if (!raw) return {}

    const parsed: unknown = JSON.parse(raw)
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      Array.isArray(parsed)
    ) {
      return {}
    }

    const record = parsed as Partial<DurableClickIdRecord>
    const updatedAtMs = Date.parse(
      String(record.updatedAt ?? '')
    )
    if (!Number.isFinite(updatedAtMs)) return {}
    if (nowMs - updatedAtMs > CLICK_ID_LOCAL_TTL_MS) return {}

    const identifiers = sanitizeClickIds(record.identifiers)
    if (hasInvalidStoredMetaClick(record.identifiers)) {
      repairStoredClickIds(storage, CLICK_ID_LOCAL_KEY, identifiers, record.updatedAt)
    }
    return identifiers
  } catch {
    return {}
  }
}

function persistClickIds(
  storage: StorageLike | undefined,
  key: string,
  identifiers: Record<string, string>
) {
  if (!storage || Object.keys(identifiers).length === 0) return

  try {
    storage.setItem(key, JSON.stringify(identifiers))
  } catch {
    // Ignore quota / privacy-mode failures
  }
}

function persistDurableClickIds(
  storage: StorageLike | undefined,
  identifiers: Record<string, string>,
  nowMs: number
) {
  if (!storage || Object.keys(identifiers).length === 0) return

  try {
    const record: DurableClickIdRecord = {
      identifiers,
      updatedAt: new Date(nowMs).toISOString()
    }
    storage.setItem(CLICK_ID_LOCAL_KEY, JSON.stringify(record))
  } catch {
    // Ignore quota / privacy-mode failures
  }
}

function getDefaultSessionStorage(): StorageLike | undefined {
  if (typeof window === 'undefined') return undefined

  try {
    return window.sessionStorage
  } catch {
    return undefined
  }
}

function getDefaultLocalStorage(): StorageLike | undefined {
  if (typeof window === 'undefined') return undefined

  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

// The tab keeps the preview click's marker across reloads, so a later write
// in the same tab cannot move the session's preview click into the record.
function rememberTestModeSnapchatClick(storage: StorageLike | undefined) {
  try {
    if (testModeSnapchatClickId !== undefined) {
      storage?.setItem(SNAPCHAT_TEST_CLICK_SESSION_KEY, testModeSnapchatClickId)
    } else {
      testModeSnapchatClickId =
        storage?.getItem(SNAPCHAT_TEST_CLICK_SESSION_KEY) || undefined
    }
  } catch {
    // Privacy-mode storage: the in-memory marker still covers this page.
  }
}

// A preview click never replaces or extends the durable Snap click: the
// record keeps whatever real click it held before.
function withoutTestModeSnapchatClick(
  identifiers: Record<string, string>,
  durable: Record<string, string>
): Record<string, string> {
  if (
    testModeSnapchatClickId === undefined ||
    identifiers.sc_click_id !== testModeSnapchatClickId
  ) {
    return identifiers
  }
  const rest = { ...identifiers }
  delete rest.sc_click_id
  return durable.sc_click_id ?
      { ...rest, sc_click_id: durable.sc_click_id }
    : rest
}

/**
 * URL click IDs win over freshly observed first-party cookie values,
 * which in turn win over session/local values for the same key.
 * Newly seen URL/cookie values are merged into sessionStorage and a
 * 90-day localStorage record so click attribution survives navigation
 * and the cross-domain Shopify checkout handoff. No access is permitted
 * until the caller authorizes marketing collection.
 */
export function resolveClickIds(
  pageUrl: string,
  sessionStorageLike: StorageLike | undefined = undefined,
  localStorageLike: StorageLike | undefined = undefined,
  nowMs: number = Date.now(),
  observedClickIds: Record<string, string> = {},
  persist: boolean = true
): Record<string, string> | undefined {
  if (!persist) return undefined
  sessionStorageLike ??= getDefaultSessionStorage()
  localStorageLike ??= getDefaultLocalStorage()
  const fromUrl = readClickIdsFromSearchParams(
    new URL(pageUrl).searchParams
  )
  rememberTestModeSnapchatClick(sessionStorageLike)
  const observedMetaClick = readObservedMetaFbclid(pageUrl).value
  if (observedMetaClick) fromUrl.fbclid = observedMetaClick
  const fromObserved = sanitizeClickIds({
    ...(ephemeralSnapchatClickId ?
      { sc_click_id: ephemeralSnapchatClickId }
    : {}),
    ...observedClickIds
  })
  const fromSession = readPersistedClickIds(
    sessionStorageLike,
    CLICK_ID_SESSION_KEY
  )
  const fromLocal = readDurableClickIds(localStorageLike, nowMs)
  const merged = {
    ...fromLocal,
    ...fromSession,
    ...fromObserved,
    ...fromUrl
  }
  const hasNewObservedValue = Object.entries(fromObserved).some(
    ([key, value]) =>
      fromSession[key] !== value && fromLocal[key] !== value
  )

  if (
    persist &&
    (Object.keys(fromUrl).length > 0 ||
      Object.keys(merged).length > 0)
  ) {
    if (Object.keys(fromUrl).length > 0 || hasNewObservedValue) {
      persistClickIds(
        sessionStorageLike,
        CLICK_ID_SESSION_KEY,
        merged
      )
      persistDurableClickIds(
        localStorageLike,
        withoutTestModeSnapchatClick(merged, fromLocal),
        nowMs
      )
    } else if (
      Object.keys(fromSession).length === 0 &&
      Object.keys(fromLocal).length > 0
    ) {
      // Hydrate the current tab from durable storage without extending TTL.
      persistClickIds(
        sessionStorageLike,
        CLICK_ID_SESSION_KEY,
        merged
      )
    }
  }

  return Object.keys(merged).length > 0 ? merged : undefined
}

export function clearEphemeralSnapchatClickId() {
  ephemeralSnapchatClickId = undefined
  testModeSnapchatClickId = undefined
}

export function clearStoredClickIds() {
  clearEphemeralSnapchatClickId()
  for (const [storage, key] of [
    [getDefaultSessionStorage(), CLICK_ID_SESSION_KEY],
    [getDefaultSessionStorage(), SNAPCHAT_TEST_CLICK_SESSION_KEY],
    [getDefaultLocalStorage(), CLICK_ID_LOCAL_KEY]
  ] as const) {
    try {
      storage?.removeItem?.(key)
    } catch {
      // Storage may be unavailable after marketing consent is withdrawn.
    }
  }
}

export function clearStoredSnapchatClickId(
  sessionStorageLike:
    | StorageLike
    | undefined = getDefaultSessionStorage(),
  localStorageLike:
    | StorageLike
    | undefined = getDefaultLocalStorage()
) {
  clearEphemeralSnapchatClickId()

  try {
    sessionStorageLike?.removeItem?.(SNAPCHAT_TEST_CLICK_SESSION_KEY)
  } catch {
    // Ignore unavailable privacy storage.
  }

  try {
    const raw = sessionStorageLike?.getItem(CLICK_ID_SESSION_KEY)
    if (raw && sessionStorageLike) {
      const identifiers = sanitizeClickIds(JSON.parse(raw))
      delete identifiers.sc_click_id
      sessionStorageLike.setItem(
        CLICK_ID_SESSION_KEY,
        JSON.stringify(identifiers)
      )
    }
  } catch {
    // Ignore unavailable or corrupted privacy storage.
  }

  try {
    const raw = localStorageLike?.getItem(CLICK_ID_LOCAL_KEY)
    if (raw && localStorageLike) {
      const parsed = JSON.parse(
        raw
      ) as Partial<DurableClickIdRecord>
      const identifiers = sanitizeClickIds(parsed.identifiers)
      delete identifiers.sc_click_id
      localStorageLike.setItem(
        CLICK_ID_LOCAL_KEY,
        JSON.stringify({
          identifiers,
          updatedAt: parsed.updatedAt
        })
      )
    }
  } catch {
    // Ignore unavailable or corrupted privacy storage.
  }
}

export { CLICK_ID_LOCAL_KEY, CLICK_ID_SESSION_KEY }
