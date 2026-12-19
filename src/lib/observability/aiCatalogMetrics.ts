import { metric } from "@vercel/functions";

export type EmbeddingBatchOutcome = "success" | "error";
export type CatalogSearchSurface =
  | "agent_tool"
  | "search_index"
  | "pgvector_hybrid";
export type CatalogSearchOutcome = "success" | "error";

export interface EmbeddingBatchMetricInput {
  readonly model: string;
  readonly taskType: string;
  readonly outcome: EmbeddingBatchOutcome;
  readonly batchSize: number;
  readonly durationMs: number;
}

export interface CatalogSearchMetricInput {
  readonly surface: CatalogSearchSurface;
  readonly outcome: CatalogSearchOutcome;
  readonly hitCount: number;
  readonly topScore?: number;
  readonly durationMs: number;
}

function roundSafeDurationMs(durationMs: number): number {
  return Number.isFinite(durationMs) && durationMs >= 0
    ? Math.round(durationMs)
    : 0;
}

function normalizeCount(value: number): number {
  return Number.isFinite(value) && value >= 0 ? Math.round(value) : 0;
}

/**
 * Emits one low-cardinality metric summary per Gemini embedding batch call.
 * Never emit per item in a loop, and never attach input text or API keys.
 */
export function emitEmbeddingBatchMetrics(
  input: EmbeddingBatchMetricInput,
  emitFn: typeof metric = metric,
): void {
  const safeDurationMs = roundSafeDurationMs(input.durationMs);
  const safeBatchSize = normalizeCount(input.batchSize);

  try {
    emitFn("ai_catalog.embedding.batch.count", 1, {
      model: input.model,
      task_type: input.taskType,
      outcome: input.outcome,
    });
    emitFn("ai_catalog.embedding.batch.duration_ms", safeDurationMs, {
      model: input.model,
      task_type: input.taskType,
      outcome: input.outcome,
    });
    emitFn("ai_catalog.embedding.batch.size", safeBatchSize, {
      model: input.model,
      task_type: input.taskType,
    });
  } catch {
    // Safe no-op outside Vercel Function runtime / test harnesses.
  }
}

/**
 * Emits low-cardinality metrics for product search, agent ranking, and
 * hybrid pgvector retrieval. Never include raw user queries in tags.
 */
export function emitCatalogSearchMetrics(
  input: CatalogSearchMetricInput,
  emitFn: typeof metric = metric,
): void {
  const safeDurationMs = roundSafeDurationMs(input.durationMs);
  const safeHitCount = normalizeCount(input.hitCount);

  try {
    emitFn("ai_catalog.search.count", 1, {
      surface: input.surface,
      outcome: input.outcome,
      empty: safeHitCount === 0 ? "yes" : "no",
    });
    emitFn("ai_catalog.search.duration_ms", safeDurationMs, {
      surface: input.surface,
      outcome: input.outcome,
    });
    emitFn("ai_catalog.search.hits", safeHitCount, {
      surface: input.surface,
    });
    if (
      input.topScore !== undefined &&
      Number.isFinite(input.topScore) &&
      input.topScore >= 0
    ) {
      emitFn(
        "ai_catalog.search.top_score",
        Number(input.topScore.toFixed(4)),
        { surface: input.surface },
      );
    }
  } catch {
    // Safe no-op outside Vercel Function runtime / test harnesses.
  }
}
