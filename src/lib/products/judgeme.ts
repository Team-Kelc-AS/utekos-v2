import 'server-only';

import publishedReviews from './publishedReviews.json';

export type JudgeMeReview = {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string | null;
  verified: boolean;
};

export type JudgeMeReviews = {
  average: number;
  count: number;
  reviews: JudgeMeReview[];
};

export type JudgeMeStoreReviews = Pick<JudgeMeReviews, 'count' | 'reviews'>;

// Public reviews are maintained with the storefront. Never fetch during a render.
const productReviews = new Map<string, JudgeMeReviews>(
  publishedReviews.products.map(({ id, average, count, reviews }) => [id, { average, count, reviews }]),
);

export function getJudgeMeReviews(productId: string): JudgeMeReviews | null {
  return productReviews.get(productId) ?? null;
}

export function getJudgeMePreview(productId: string, limit: 3 | 40 = 3): JudgeMeReviews | null {
  const data = getJudgeMeReviews(productId);
  return data && { ...data, reviews: data.reviews.slice(0, limit) };
}

export const storeReviews: JudgeMeStoreReviews = publishedReviews.store;
