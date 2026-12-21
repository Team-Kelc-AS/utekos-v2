import "server-only";
import { emitCatalogSearchMetrics } from "@/lib/observability/aiCatalogMetrics";
import type { SearchItem } from "@/lib/search/types";
import { productPath } from "@/lib/seo/site";
import { embeddingCredentials, embedBatchWithGemini, formatPgVectorLiteral } from "./embeddings";

// Only return products already present in the storefront index. A database result is never a link.
export async function hybridProductSearch(
  query: string, items: SearchItem[], local: SearchItem[], limit: number,
): Promise<SearchItem[]> {
  // Embedding similarity alone can rank real down highly for “uten dun”.
  if (/\b(?:uten (?:ekte |animalsk )?dun|dunfri(?:tt|e)?|dunallergi|vegansk(?:e)?)\b/iu.test(query)) {
    const excluded = productPath("utekos-dun");
    items = items.filter(item => item.href !== excluded);
    local = local.filter(item => item.href !== excluded);
  }
  if (query.trim().split(/\s+/).length < 3 || /@|https?:|\d{5}|(?:\d[ -]?){8}/i.test(query) ||
      !process.env.SUPABASE_VERCEL_SUPABASE_SECRET_KEY) return local;

  const start = performance.now();
  const signal = AbortSignal.timeout(2500);
  try {
    const threshold = Number(process.env.UTEKOS_COHERE_THRESHOLD);
    const useCohere = process.env.UTEKOS_COHERE_SEARCH === "1" && threshold > 0 && threshold <= 1;
    const data = await (async () => {
      if (useCohere) {
        const { matchCohereProducts } = await import("./cohere5");
        return matchCohereProducts(query, signal);
      }
      const { catalogClient } = await import("./catalogClient");
      const db = catalogClient();
      const [embedding] = await embedBatchWithGemini([{ text: query }], {
        ...embeddingCredentials(), taskType: "RETRIEVAL_QUERY", signal,
      });
      const { data, error } = await db.rpc("match_utekos_catalog_hybrid", {
        p_query_text: query, p_query_embedding: formatPgVectorLiteral(embedding!),
        p_match_count: 8, p_filter_kind: "product",
      }).abortSignal(signal);
      if (error || !Array.isArray(data)) throw new Error("Catalog search unavailable");
      return data;
    })();
    const matches: SearchItem[] = [];
    for (const row of data) {
      if (typeof row.slug !== "string" || !(row.cosine_similarity >= (useCohere ? threshold : 0.68))) continue;
      const item = items.find(entry => entry.href === productPath(row.slug));
      if (item) matches.push(item);
    }
    emitCatalogSearchMetrics({ surface: "pgvector_hybrid", outcome: "success",
      hitCount: matches.length, durationMs: performance.now() - start });
    const exact = local.filter(item => query.toLowerCase().includes(item.title.toLowerCase()));
    return [...new Map([...exact, ...matches, ...local].map(item => [item.href, item])).values()].slice(0, limit);
  } catch {
    emitCatalogSearchMetrics({ surface: "pgvector_hybrid", outcome: "error",
      hitCount: 0, durationMs: performance.now() - start });
    return local;
  }
}
