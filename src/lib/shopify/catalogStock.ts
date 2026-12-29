import 'server-only';
import { z } from 'zod';
import { catalogClient } from '@/lib/ai-catalog/catalogClient';

const amount = z.string().regex(/^\d+(\.\d{1,2})?$/).refine(value => Number(value) > 0);
const rows = z.array(z.object({
  productId: z.string().regex(/^gid:\/\/shopify\/Product\/\d+$/),
  id: z.string().regex(/^gid:\/\/shopify\/ProductVariant\/\d+$/),
  price: amount, compareAtPrice: amount.nullable(), currency: z.literal('NOK'),
  sku: z.string().nullable(), barcode: z.string().nullable(),
  quantity: z.number().int().nullable(), available: z.boolean(),
  syncedAt: z.iso.datetime({ offset: true }),
})).min(1);

export async function readCatalogStock() {
  const { data, error } = await catalogClient().rpc('utekos_storefront_stock');
  if (error) throw new Error('Supabase storefront catalog unavailable');
  const snapshot = rows.parse(data);
  const index = new Map(snapshot.map(row => [row.id, row]));
  if (index.size !== snapshot.length || snapshot.some(row => Date.now() - Date.parse(row.syncedAt) > 3600000))
    throw new Error('Stale or inconsistent storefront catalog');

  return function applyStock<T extends { id: string }>(productId: string, nodes: T[]) {
    return nodes.flatMap(node => {
      const row = index.get(node.id);
      if (!row) return [];
      if (row.productId !== productId) throw new Error('Catalog product identity mismatch');
      const money = (value: string) => ({ amount: value, currencyCode: row.currency });
      return [{
        ...node, price: money(row.price), compareAtPrice: row.compareAtPrice ? money(row.compareAtPrice) : null,
        sku: row.sku, barcode: row.barcode, availableForSale: row.available,
        currentlyNotInStock: row.available && row.quantity !== null && row.quantity <= 0,
        quantityAvailable: row.quantity,
      }];
    });
  };
}
