import { SpanStatusCode } from "@opentelemetry/api";
import { connection } from "next/dist/server/request/connection";
import { emitCatalogSearchMetrics } from "@/lib/observability/aiCatalogMetrics";
import { measureSpan } from "@/lib/observability/measureSpan";
import { getSearchIndex } from "@/lib/search/getSearchIndex";
import { unstable_rethrow } from "next/dist/client/components/unstable-rethrow";

export async function GET() {
  // Cache the validated data, never a route response produced during an outage.
  await connection();
  const startedAt = performance.now();

  return measureSpan(
    "ai_catalog.search_index",
    { "ai_catalog.surface": "search_index" },
    async (span) => {
      try {
        const index = await getSearchIndex();
        const hitCount = index.groups.reduce(
          (total, group) => total + group.items.length,
          0,
        );
        span.setAttributes({
          "ai_catalog.outcome": "success",
          "ai_catalog.hit_count": hitCount,
        });
        emitCatalogSearchMetrics({
          surface: "search_index",
          outcome: "success",
          hitCount,
          durationMs: performance.now() - startedAt,
        });

        return Response.json(index, {
          headers: { "Cache-Control": "no-store" },
        });
      } catch (error) {
        unstable_rethrow(error);
        const category = error instanceof Error ? error.name : "Error";
        span.setAttribute("ai_catalog.outcome", "error");
        span.setStatus({ code: SpanStatusCode.ERROR, message: category });
        emitCatalogSearchMetrics({
          surface: "search_index",
          outcome: "error",
          hitCount: 0,
          durationMs: performance.now() - startedAt,
        });

        // Do not cache a partial or empty catalog as a successful search index.
        return Response.json(
          { error: "Søket er midlertidig utilgjengelig." },
          {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          },
        );
      }
    },
  );
}
