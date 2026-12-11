import { getCache } from "@vercel/functions";
import { z } from "zod";
import { isCategorySlug } from "@/lib/catalog/categories";
import type { CursorConnection } from "@/lib/catalog/paginateConnection";
import { resolveVariant, variantParamKeys, type ProductSearchParams } from "@/lib/products/variants";
import { completeConnection } from "./completeConnection";
import { shopifyFetch } from "./client";

const variantList = z.array(z.object({
  id: z.string(),
  availableForSale: z.boolean(),
  selectedOptions: z.array(z.object({ name: z.string(), value: z.string() })),
}));
type Variants = z.infer<typeof variantList>;
const query = `query ProductVariantSelectors($handle: String!, $after: String) {
  product(handle: $handle) {
    variants(first: 250, after: $after) {
      nodes { id availableForSale selectedOptions { name value } }
      pageInfo { hasNextPage endCursor }
    }
  }
}`;

async function readVariants(handle: string): Promise<Variants> {
  // One compact entry per product, independent of tracking parameters or variant combinations.
  const cache = getCache({ namespace: "product-variant-selectors-v1", keyHashFunction: key => key });
  const cached = await cache.get(handle);
  if (cached !== null) return variantList.parse(cached);

  async function readPage(after: string | null) {
    const { product } = await shopifyFetch<{ product: { variants: CursorConnection<Variants[number]> } | null }, { handle: string; after: string | null }>({
      query, variables: { handle, after },
    });
    return product?.variants ?? null;
  }
  const first = await readPage(null);
  if (!first) return [];
  const { nodes } = await completeConnection(first, async after => {
    const page = await readPage(after);
    if (!page) throw new Error("Product disappeared during variant validation");
    return page;
  });
  await cache.set(handle, nodes, { ttl: 60, tags: [`shopify:product:${handle}`] });
  return nodes;
}

export async function invalidProductVariant(url: Pick<URL, "pathname" | "searchParams">) {
  if (!variantParamKeys.some(key => url.searchParams.has(key))) return false;
  const match = /^\/produkter\/([^/]+)\/?$/.exec(url.pathname);
  if (!match) return false;
  let handle: string;
  try {
    handle = decodeURIComponent(match[1]);
  } catch (error) {
    if (error instanceof URIError) return true;
    throw error;
  }
  if (isCategorySlug(handle)) return false;

  const params: ProductSearchParams = {};
  for (const key of variantParamKeys) {
    const values = url.searchParams.getAll(key);
    if (values.length > 1) return true;
    if (values.length) params[key] = values[0];
  }
  const nodes = await readVariants(handle);
  return !resolveVariant({ handle, variants: { nodes } }, params);
}
