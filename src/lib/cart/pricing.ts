import type { Money } from '@/lib/shopify/product-types';
import type { Cart, CartLine } from './types';

// Display only. Shopify decides every price and discount; this file only
// presents what the cart already holds. It is never used for event values,
// checkout or the free-shipping threshold. Sums run in øre so that rounding
// cannot make the rows disagree.

const toOre = (money: Money | null | undefined) => money ? Math.round(Number(money.amount) * 100) : Number.NaN;
const fromOre = (ore: number, currencyCode: string): Money => ({ amount: (ore / 100).toFixed(2), currencyCode });

export type LinePricing = {
  /** What the buyer pays for the line. */
  total: Money;
  /** The higher of Shopify's pre-discount line price and compare-at × quantity, when it is above total. */
  before: Money | null;
  /** Whole-percent saving, shown only from 1 %. */
  percent: number | null;
  /** Customer-facing discount titles or codes, without duplicates. */
  labels: string[];
};

export function linePricing(line: CartLine): LinePricing {
  const currency = line.total.currencyCode;
  const total = toOre(line.total);
  const none: LinePricing = { total: line.total, before: null, percent: null, labels: [] };
  if (!Number.isFinite(total) || total < 0) return none;
  let before = total;
  if (line.listTotal?.currencyCode === currency && Number.isFinite(toOre(line.listTotal))) {
    before = Math.max(before, toOre(line.listTotal));
  }
  if (line.compareAtUnit?.currencyCode === currency && Number.isFinite(toOre(line.compareAtUnit))) {
    before = Math.max(before, toOre(line.compareAtUnit) * line.quantity);
  }
  const percent = Math.round((before - total) * 100 / before);
  if (!(before > total) || percent < 1) return none;
  const labels = [...new Set((line.discounts ?? [])
    .map(discount => discount.label?.trim() ?? '')
    .filter(label => label.length > 0))];
  return { total: line.total, before: fromOre(before, currency), percent, labels };
}

export type CartSummary = {
  /** Sum of the lines before any saving. */
  before: Money;
  /** Line savings plus order discounts; zero when there are none. */
  saved: Money;
  /** The amount after every discount Shopify has applied in the cart. */
  payable: Money;
  labels: string[];
};

export function cartSummary(cart: Cart): CartSummary | null {
  const currency = cart.subtotal.currencyCode;
  const subtotal = toOre(cart.subtotal);
  const total = toOre(cart.total);
  if (cart.total.currencyCode !== currency || !Number.isFinite(subtotal) || !Number.isFinite(total)) return null;
  let before = 0;
  let lineTotals = 0;
  const labels = new Set<string>();
  for (const line of cart.lines) {
    if (line.total.currencyCode !== currency) return null;
    const pricing = linePricing(line);
    lineTotals += toOre(line.total);
    before += pricing.before ? toOre(pricing.before) : toOre(line.total);
    pricing.labels.forEach(label => labels.add(label));
  }
  if (!Number.isFinite(before)) return null;
  // Order discounts sit between Shopify's cart subtotal and total.
  const payable = Math.min(subtotal, total);
  const saved = (before - lineTotals) + (subtotal - payable);
  if (saved < 0) return null;
  for (const code of cart.discountCodes ?? []) if (code.applicable && subtotal > payable) labels.add(code.code);
  return {
    before: fromOre(saved > 0 ? payable + saved : payable, currency),
    saved: fromOre(saved, currency),
    payable: fromOre(payable, currency),
    labels: [...labels],
  };
}

export function formatPercentOff(percent: number) {
  // nb-NO writes a no-break space before the percent sign.
  return `−${new Intl.NumberFormat('nb-NO', { style: 'percent', maximumFractionDigits: 0 }).format(percent / 100)}`;
}
