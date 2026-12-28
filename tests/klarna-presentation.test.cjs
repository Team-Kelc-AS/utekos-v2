/* eslint-disable @typescript-eslint/no-require-imports */
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');
const { visibleOptions } = loadTypeScript('assets/components/klarna/networkButton.ts', { mocks: { '@/lib/cart/client': {} } });
const regular = { paymentButton: {}, paymentOptionId: 'a' };
const saved = { paymentButton: {}, paymentOptionId: 'b' };
test('honors visibility, approval and preselection for both SDK result formats', () => {
  const view = { instruction: 'SHOW_KLARNA', paymentOption: regular, savedPaymentOption: saved };
  assert.deepEqual([...visibleOptions(view)], [saved, regular]);
  assert.equal(visibleOptions({ ...view, instruction: 'HIDE_KLARNA' }).length, 0);
  assert.equal(visibleOptions({ ...view, paymentStatus: 'PENDING_PARTNER_AUTHORIZATION' }).length, 0);
  const options = { paymentOptions: [regular, saved], preselectedPaymentOptionId: 'b' };
  assert.deepEqual([...visibleOptions({ ...options, instruction: 'SHOW_ONLY_KLARNA' })], [saved]);
  assert.deepEqual([...visibleOptions({ ...options, instruction: 'PRESELECT_KLARNA' })], [regular, saved]);
});
