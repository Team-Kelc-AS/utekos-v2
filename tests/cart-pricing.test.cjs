/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadTypeScript } = require('./load-typescript.cjs');
const { linePricing, cartSummary, formatPercentOff } = loadTypeScript('lib/cart/pricing.ts');
const money = (amount, currencyCode = 'NOK') => ({ amount: String(amount), currencyCode });
const line = (extra = {}) => ({ id: 'l', quantity: 1, total: money('1791.0'), listTotal: money('1990.0'), compareAtUnit: null, discounts: [], ...extra });
const cart = (lines, extra = {}) => ({ lines, subtotal: money(lines.reduce((sum, l) => sum + Number(l.total.amount), 0)), total: money(lines.reduce((sum, l) => sum + Number(l.total.amount), 0)), discountCodes: [], ...extra });

test('a Shopify line discount shows the price before, a whole percent and the discount title once', () => {
  const pricing = linePricing(line({ discounts: [{ label: 'Julerabatt', amount: money('199.0') }, { label: ' Julerabatt ', amount: money('0.5') }] }));
  assert.deepEqual(JSON.parse(JSON.stringify(pricing)), { total: money('1791.0'), before: money('1990.00'), percent: 10, labels: ['Julerabatt'] });
});

test('compare-at price times quantity is used when it is above the line price', () => {
  const pricing = linePricing(line({ quantity: 2, total: money('3580.0'), listTotal: money('3580.0'), compareAtUnit: money('1990.0') }));
  assert.equal(pricing.before.amount, '3980.00');
  assert.equal(pricing.percent, 10);
});

test('no saving, rounding noise, other currencies and old cart payloads show only the price', () => {
  for (const candidate of [
    line({ listTotal: money('1791.0') }),
    line({ total: money('1990.0'), listTotal: money('1990.01') }),
    line({ listTotal: money('1990.0', 'EUR') }),
    line({ listTotal: undefined, compareAtUnit: undefined, discounts: undefined }),
    line({ compareAtUnit: money('1000.0'), listTotal: money('1791.0') }),
  ]) {
    const pricing = linePricing(candidate);
    assert.equal(pricing.before, null);
    assert.equal(pricing.percent, null);
    assert.deepEqual(Array.from(pricing.labels), []);
  }
});

test('the cart summary adds line savings and order discounts so the rows add up', () => {
  const lines = [line({ discounts: [{ label: 'Julerabatt', amount: money('199.0') }] }), line({ id: 'b', total: money('299.0'), listTotal: money('299.0') })];
  const plain = cartSummary(cart(lines));
  assert.deepEqual(JSON.parse(JSON.stringify(plain)), { before: money('2289.00'), saved: money('199.00'), payable: money('2090.00'), labels: ['Julerabatt'] });
  const coded = cartSummary(cart(lines, { total: money('1990.0'), discountCodes: [{ code: 'VELKOMMEN', applicable: true }, { code: 'UGYLDIG', applicable: false }] }));
  assert.deepEqual(JSON.parse(JSON.stringify(coded)), { before: money('2289.00'), saved: money('299.00'), payable: money('1990.00'), labels: ['Julerabatt', 'VELKOMMEN'] });
  assert.equal(Number(coded.before.amount) - Number(coded.saved.amount), Number(coded.payable.amount));
});

test('a cart without savings has zero saved, and mixed currencies give no summary', () => {
  const none = cartSummary(cart([line({ total: money('699.0'), listTotal: money('699.0') })]));
  assert.equal(none.saved.amount, '0.00');
  assert.equal(none.payable.amount, '699.00');
  assert.equal(cartSummary(cart([line()], { total: money('1791.0', 'EUR') })), null);
});

test('percent labels use the Norwegian minus and spacing', () => {
  assert.equal(formatPercentOff(10), '−10 %');
});
