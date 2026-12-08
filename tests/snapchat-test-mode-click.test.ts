import test from 'node:test'
import assert from 'node:assert/strict'
import {
  clearEphemeralSnapchatClickId,
  resolveClickIds,
} from '../src/lib/analytics/clickIdSessionStore'

class MemoryStorage {
  private values = new Map<string, string>()
  getItem(key: string) { return this.values.get(key) ?? null }
  setItem(key: string, value: string) { this.values.set(key, value) }
  removeItem(key: string) { this.values.delete(key) }
}

const NOW = Date.parse('2026-12-08T12:00:00Z')
const REAL = '6f0e4f53-6c6f-4a43-9d1f-2f5d1a7a0b11'
const PREVIEW = '0b1c2d3e-4f50-4617-8899-aabbccddeeff'

function durable(local: MemoryStorage) {
  const raw = local.getItem('utekos_click_ids_v1')
  return raw ? (JSON.parse(raw) as { identifiers: Record<string, string> }).identifiers : undefined
}

test('a real Snap click is kept in the 90-day record', () => {
  clearEphemeralSnapchatClickId()
  const session = new MemoryStorage(), local = new MemoryStorage()
  const ids = resolveClickIds(`https://utekos.no/?ScCid=${REAL}`, session, local, NOW)
  assert.equal(ids?.sc_click_id, REAL)
  assert.equal(durable(local)?.sc_click_id, REAL)
})

test('a preview click follows the visit but never enters the 90-day record', () => {
  clearEphemeralSnapchatClickId()
  const session = new MemoryStorage(), local = new MemoryStorage()
  const ids = resolveClickIds(`https://utekos.no/?ScCid=${PREVIEW}&ScTestModeId=abc`, session, local, NOW)
  assert.equal(ids?.sc_click_id, PREVIEW, 'the landing events still carry the preview click')
  assert.equal(durable(local)?.sc_click_id, undefined)

  // Next page in the same tab after a reload, now with another provider's click in the URL.
  clearEphemeralSnapchatClickId()
  const next = resolveClickIds('https://utekos.no/produkter?msclkid=0123456789abcdef0123456789abcdef', session, local, NOW + 1000)
  assert.equal(next?.sc_click_id, PREVIEW)
  assert.equal(durable(local)?.sc_click_id, undefined, 'the tab marker survives the reload')
  assert.equal(durable(local)?.msclkid, '0123456789abcdef0123456789abcdef')
})

test('a preview click does not replace a real click already in the record', () => {
  clearEphemeralSnapchatClickId()
  const session = new MemoryStorage(), local = new MemoryStorage()
  resolveClickIds(`https://utekos.no/?ScCid=${REAL}`, session, local, NOW)

  clearEphemeralSnapchatClickId()
  const previewSession = new MemoryStorage()
  resolveClickIds(`https://utekos.no/?ScCid=${PREVIEW}&ScTestModeId=abc`, previewSession, local, NOW + 1000)
  assert.equal(durable(local)?.sc_click_id, REAL)
})

test('a real click after a preview in the same tab is stored', () => {
  clearEphemeralSnapchatClickId()
  const session = new MemoryStorage(), local = new MemoryStorage()
  resolveClickIds(`https://utekos.no/?ScCid=${PREVIEW}&ScTestModeId=abc`, session, local, NOW)
  clearEphemeralSnapchatClickId()
  resolveClickIds(`https://utekos.no/?ScCid=${REAL}`, session, local, NOW + 1000)
  assert.equal(durable(local)?.sc_click_id, REAL)
})
