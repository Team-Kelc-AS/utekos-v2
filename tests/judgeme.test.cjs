/* eslint-disable @typescript-eslint/no-require-imports */
const assert = require('node:assert/strict');
const test = require('node:test');
const { loadTypeScript } = require('./load-typescript.cjs');
const snapshot = require('../src/lib/products/publishedReviews.json');

// The test loader has no network access or provider credentials.
const { getJudgeMeReviews, getJudgeMePreview, storeReviews } = loadTypeScript('lib/products/judgeme.ts', {
  mocks: { './publishedReviews.json': { default: snapshot } },
});

function checkPublicReviews(data) {
  assert.equal(data.count, data.reviews.length);
  assert.equal(new Set(data.reviews.map(item => item.id)).size, data.count);
  for (const review of data.reviews) {
    assert.deepEqual(Object.keys(review).sort(), ['author', 'body', 'date', 'id', 'rating', 'title', 'verified']);
    assert.ok(review.id && review.author.trim());
    assert.ok(Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5);
    assert.equal(typeof review.verified, 'boolean');
    assert.ok(review.date === null || Number.isFinite(Date.parse(review.date)));
    for (const text of [review.author, review.title, review.body]) {
      assert.equal(typeof text, 'string');
      assert.doesNotMatch(text, /<\/?[a-z][^>]*>|\S+@\S+\.\S+/i);
    }
  }
}

test('published data uses unique Shopify products and separate store reviews', () => {
  assert.equal(new Set(snapshot.products.map(item => item.id)).size, snapshot.products.length);
  assert.equal(new Set(snapshot.products.map(item => item.handle)).size, snapshot.products.length);
  assert.equal(storeReviews, snapshot.store);
  checkPublicReviews(storeReviews);
  const storeIds = new Set(storeReviews.reviews.map(item => item.id));
  for (const product of snapshot.products) {
    assert.match(product.id, /^gid:\/\/shopify\/Product\/\d+$/);
    const data = getJudgeMeReviews(product.id);
    checkPublicReviews(data);
    assert.equal(data.reviews, product.reviews);
    assert.ok(data.reviews.every(item => !storeIds.has(item.id)));
    const sum = data.reviews.reduce((total, item) => total + item.rating, 0);
    assert.equal(data.average, data.count ? Number((sum / data.count).toFixed(2)) : 0);
  }
});

test('a missing product or a variant cannot inherit a rating', () => {
  assert.equal(getJudgeMeReviews('gid://shopify/Product/0'), null);
  assert.equal(getJudgeMePreview('gid://shopify/ProductVariant/123'), null);
  const giftCard = snapshot.products.find(item => item.handle === 'gavekort');
  assert.equal(getJudgeMeReviews(giftCard.id).count, 0);
});

test('previews use the same reviews and preserve the full aggregate synchronously', () => {
  for (const product of snapshot.products) {
    for (const limit of [3, 40]) {
      const preview = getJudgeMePreview(product.id, limit);
      assert.equal(preview.count, product.count);
      assert.equal(preview.average, product.average);
      assert.deepEqual(preview.reviews, product.reviews.slice(0, limit));
    }
  }
});
