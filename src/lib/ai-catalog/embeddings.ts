import { emitEmbeddingBatchMetrics } from "@/lib/observability/aiCatalogMetrics";
import { measureSpan } from "@/lib/observability/measureSpan";
import { stemNorwegianToken, tokenizeNorwegianQuery } from "@/lib/search/agentSearch";

export const GEMINI_EMBEDDING_MODEL = "gemini-embedding-001";
export const GEMINI_EMBEDDING_DIMENSION = 768;

export type GeminiTaskType =
  | "RETRIEVAL_DOCUMENT"
  | "RETRIEVAL_QUERY"
  | "SEMANTIC_SIMILARITY";

/**
 * Eksplisitt L2-normalisering.
 * PÅKREVD for gemini-embedding-001 når outputDimensionality < 3072 (f.eks. 768),
 * fordi modellen kun auto-normaliserer full 3072d-utdata.
 */
export function l2Normalize(vector: readonly number[]): number[] {
  let sumSq = 0;
  for (let i = 0; i < vector.length; i += 1) {
    const value = vector[i] ?? 0;
    sumSq += value * value;
  }
  const magnitude = Math.sqrt(sumSq);
  if (!Number.isFinite(magnitude) || magnitude === 0) {
    return Array.from({ length: vector.length }, () => 0);
  }
  return vector.map((value) => value / magnitude);
}

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length || a.length === 0) {
    throw new Error(`Vector dimension mismatch: ${a.length} vs ${b.length}`);
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    const va = a[i] ?? 0;
    const vb = b[i] ?? 0;
    dot += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (!Number.isFinite(denom) || denom === 0) return 0;
  return dot / denom;
}

export function formatPgVectorLiteral(vector: readonly number[]): string {
  return `[${vector.map((value) => Number(value.toFixed(8))).join(",")}]`;
}

export interface GeminiBatchEmbedInput {
  readonly text: string;
  readonly title?: string;
}

export interface GeminiEmbedOptions {
  readonly apiKey: string;
  readonly gateway?: boolean;
  readonly signal?: AbortSignal;
  readonly taskType: GeminiTaskType;
  readonly dimension?: number;
  readonly model?: string;
  readonly batchSize?: number;
}

interface GeminiBatchEmbedResponse {
  embeddings?: Array<{ values?: number[] }>;
  error?: { code?: number; message?: string };
}

export function embeddingCredentials() {
  const direct = process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;
  const apiKey = direct || process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) throw new Error("Missing GEMINI_API_KEY or AI_GATEWAY_API_KEY");
  return { apiKey, gateway: !direct };
}

export async function embedBatchWithGemini(
  inputs: readonly GeminiBatchEmbedInput[],
  options: GeminiEmbedOptions,
): Promise<number[][]> {
  if (inputs.length === 0) return [];
  const model = options.model ?? GEMINI_EMBEDDING_MODEL;
  const dimension = options.dimension ?? GEMINI_EMBEDDING_DIMENSION;
  const batchSize = Math.max(1, Math.min(options.batchSize ?? 50, 100));
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:batchEmbedContents`;
  const startedAt = performance.now();
  let outcome: "success" | "error" = "success";

  try {
    return await measureSpan(
      "ai_catalog.embed_batch",
      {
        "ai_catalog.model": model,
        "ai_catalog.task_type": options.taskType,
        "ai_catalog.dimension": dimension,
        "ai_catalog.input_count": inputs.length,
      },
      async (span) => {
        const results: number[][] = [];
        for (let offset = 0; offset < inputs.length; offset += batchSize) {
          const slice = inputs.slice(offset, offset + batchSize);
          const append = (batch: GeminiBatchEmbedResponse["embeddings"]) => {
            if (!batch || batch.length !== slice.length) throw new Error("Incomplete embedding batch");
            for (const { values } of batch) {
              if (!values || values.length !== dimension || !values.every(Number.isFinite) ||
                  !values.some(value => value !== 0)) throw new Error("Invalid embedding vector");
              results.push(l2Normalize(values));
            }
          };
          if (options.gateway) {
            const { createGateway, embedMany } = await import("ai");
            const embedSlice = (provider: ReturnType<typeof createGateway>) => embedMany({
              model: provider.embeddingModel(`google/${model}`),
              values: slice.map(item => item.title ? `${item.title}\n${item.text}` : item.text),
              providerOptions: { google: { outputDimensionality: dimension, taskType: options.taskType } },
              maxRetries: 2,
              abortSignal: options.signal ?? AbortSignal.timeout(45000),
            });
            try {
              const { embeddings } = await embedSlice(createGateway({ apiKey: options.apiKey }));
              append(embeddings.map(values => ({ values })));
            } catch (error) {
              // A configured but invalid AI_GATEWAY_API_KEY always wins over
              // OIDC in the gateway provider (including via the env var), so
              // retry once with an explicitly empty key: per getGatewayAuthToken
              // an empty string option falls through to the Vercel OIDC token.
              if (!options.apiKey) throw error;
              const { embeddings } = await embedSlice(createGateway({ apiKey: "" }));
              append(embeddings.map(values => ({ values })));
            }
            continue;
          }
          const requests = slice.map((item) => ({
            model: `models/${model}`,
            content: { parts: [{ text: item.text }] },
            taskType: options.taskType,
            outputDimensionality: dimension,
            ...(options.taskType === "RETRIEVAL_DOCUMENT" && item.title
              ? { title: item.title }
              : {}),
          }));

          const response = await fetch(endpoint, {
            method: "POST",
            signal: options.signal ?? AbortSignal.timeout(45000),
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": options.apiKey,
            },
            body: JSON.stringify({ requests }),
          });

          const payload = (await response.json()) as GeminiBatchEmbedResponse;
          if (!response.ok || !payload.embeddings) {
            const detail = payload.error?.message ?? `HTTP ${response.status}`;
            throw new Error(`Gemini batchEmbedContents failed: ${detail}`);
          }

          append(payload.embeddings);
        }

        span.setAttribute("ai_catalog.output_count", results.length);
        return results;
      },
    );
  } catch (error) {
    outcome = "error";
    throw error;
  } finally {
    emitEmbeddingBatchMetrics({
      model,
      taskType: options.taskType,
      outcome,
      batchSize: inputs.length,
      durationMs: performance.now() - startedAt,
    });
  }
}

function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Deterministisk lokal 768d L2-normalisert feature-hashing-vektor (norske ordstammer + tegn-3-gram).
 * Brukes til offline enhetstester, CI og lokal gap-analyse før GEMINI_API_KEY er satt.
 */
export function buildLocalHybridVector(
  text: string,
  dimension = GEMINI_EMBEDDING_DIMENSION,
): number[] {
  const vec = new Array<number>(dimension).fill(0);
  const tokens = tokenizeNorwegianQuery(text);

  for (const token of tokens) {
    const stem = stemNorwegianToken(token);
    const stemHash = fnv1aHash(`stem:${stem}`);
    const stemIdx = stemHash % dimension;
    const stemSign = (stemHash & 1) === 0 ? 1 : -1;
    vec[stemIdx] = (vec[stemIdx] ?? 0) + 2.5 * stemSign;

    const padded = `^${token}$`;
    for (let i = 0; i <= padded.length - 3; i += 1) {
      const trigram = padded.slice(i, i + 3);
      const triHash = fnv1aHash(`tri:${trigram}`);
      const triIdx = triHash % dimension;
      const triSign = (triHash & 1) === 0 ? 1 : -1;
      vec[triIdx] = (vec[triIdx] ?? 0) + 0.65 * triSign;
    }
  }

  return l2Normalize(vec);
}
