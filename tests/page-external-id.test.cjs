const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');
const { createFirstPartyExternalIdStore } = loadTypeScript('lib/analytics/firstPartyExternalId.ts');
const granted = { marketing: 'granted' };
const denied = { marketing: 'denied' };
const a = 'anon_11111111-1111-4111-a111-111111111111';
const b = 'anon_22222222-2222-4222-b222-222222222222';
const fixture = () => createFirstPartyExternalIdStore({
  getCookieHeader: () => '', isSecureContext: () => true,
  createId: () => b.slice(5), setCookie: () => {}
});
test('page keeps its own anonymous ID on cookie rotation, next view reads new ID', () => {
  const store = fixture();
  assert.equal(store.forPage('first', a, granted), a);
  assert.equal(store.forPage('first', b, granted), a);
  assert.equal(store.forPage('next', b, granted), b);
});
test('consent, cleared IDs and known customer changes take precedence', () => {
  for (const invalidate of [
    s => s.clear(), s => s.resetPage(), s => s.getOrCreate(denied),
    s => assert.equal(s.forPage('p', b, denied), undefined),
    s => assert.equal(s.forPage('p', undefined, granted), undefined),
    s => assert.equal(s.forPage('p', 'known', granted), 'known'),
  ]) {
    const store = fixture();
    assert.equal(store.forPage('p', a, granted), a);
    invalidate(store);
    assert.equal(store.forPage('p', b, granted), b);
  }
});
