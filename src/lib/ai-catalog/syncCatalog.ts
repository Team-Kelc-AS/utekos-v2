import { createHash } from "node:crypto";
import { z } from "zod";
import { catalogFacts, weightSummary } from "../product-card/catalogFacts";
import { getProductPageDescriptionText } from "../products/content";
import { UTEKOS_BUYER_BENCHMARK_QUERIES as queries } from "./benchmarkQueries";
import { catalogClient } from "./catalogClient";
import { buildUtekosSemanticCorpus, type AiCatalogDocument } from "./corpus";
import {
  embedBatchWithGemini, embeddingCredentials, formatPgVectorLiteral,
  GEMINI_EMBEDDING_DIMENSION, GEMINI_EMBEDDING_MODEL,
} from "./embeddings";

const stateSchema = z.object({
  fingerprint: z.string().nullable(),
  documents: z.number(), benchmarks: z.number(), products: z.number(),
  qna: z.array(z.object({
    id: z.uuid(), question: z.string(), answer: z.string(), title: z.string().nullable(), embedded: z.boolean(),
  })),
});

function vector(values: number[]) {
  if (values.length !== GEMINI_EMBEDDING_DIMENSION || !values.every(Number.isFinite) ||
      Math.abs(Math.hypot(...values) - 1) > 0.00001) throw new Error("Invalid unit vector");
  return formatPgVectorLiteral(values);
}

export async function syncCatalog(precomputed?: {
  corpus: AiCatalogDocument[]; docVectors: number[][]; queryVectors: number[][];
}) {
  const db = catalogClient();
  const { data, error } = await db.rpc("utekos_catalog_state");
  if (error) throw new Error(`Catalog state: ${error.message}`);
  const state = stateSchema.parse(data);
  const qna = state.qna.map(({ id, title, question, answer }) => ({ id, title, question, answer }));
  const corpus = precomputed?.corpus ?? buildUtekosSemanticCorpus();
  if (process.env.UTEKOS_COHERE_INDEX === "1") {
    try {
      const { syncCohereProducts } = await import("./cohere5");
      await syncCohereProducts(corpus);
    } catch (failure) {
      console.error("Cohere product indexing failed", failure instanceof Error ? (/^(Invalid Cohere vector dimension \d+|Cohere publication failed [A-Z0-9]+|Incomplete Cohere batch|Cannot read Cohere revision)$/.test(failure.message) ? failure.message : failure.name) : "unknown");
    }
  }
  const credentials = embeddingCredentials();
  const inputs = catalogFacts.flatMap(p => {
    const description = getProductPageDescriptionText(p.handle) || p.subtitle;
    const spec = [p.material, weightSummary(p.handle), p.wash && `Vask ${p.wash} °C`, p.country].filter(Boolean).join(". ");
    const options = p.variants.map(v => [v.size, v.sku].join(" ")).join(", ");
    return [
      { title: p.title, text: [p.subtitle, p.modes.join(", "), description].filter(Boolean).join(". ") },
      { title: p.title, text: [p.title, spec, options].filter(Boolean).join(". ") },
      { title: p.title, text: [p.title, p.subtitle, spec, options].filter(Boolean).join(". ") },
    ];
  });
  const fingerprint = createHash("sha256").update(JSON.stringify({
    model: GEMINI_EMBEDDING_MODEL, gateway: credentials.gateway, dimension: GEMINI_EMBEDDING_DIMENSION,
    catalogFacts, inputs, qna, corpus, queries,
  })).digest("hex");
  if (state.fingerprint === fingerprint && state.documents === corpus.length &&
      state.benchmarks === queries.length && state.products === catalogFacts.length &&
      state.qna.every(q => q.embedded)) return { unchanged: true };

  const documents = { ...credentials, taskType: "RETRIEVAL_DOCUMENT" as const };
  const docVectors = precomputed?.docVectors ?? await embedBatchWithGemini(corpus.map(d => ({ title: d.title, text: d.content })), documents);
  const queryVectors = precomputed?.queryVectors ?? await embedBatchWithGemini(
    queries.map(q => ({ text: q.query })), { ...credentials, taskType: "RETRIEVAL_QUERY" },
  );
  const commerce = await embedBatchWithGemini([
    ...inputs, ...qna.map(q => ({ title: q.title ?? "Utekos", text: `${q.question}\n${q.answer}` })),
  ], documents);

  const payload = {
    previous: state.fingerprint, fingerprint,
    documents: corpus.map((doc, i) => ({ ...doc, vector: vector(docVectors[i]!) })),
    benchmarks: queries.map((q, i) => ({ ...q, vector: vector(queryVectors[i]!) })),
    products: catalogFacts.map((p, i) => ({
      ...p, scenario: vector(commerce[3*i]!), spec: vector(commerce[3*i+1]!), feed: vector(commerce[3*i+2]!),
    })),
    qna: qna.map((q, i) => ({ ...q, vector: vector(commerce[inputs.length+i]!) })),
  };
  const result = await db.rpc("publish_utekos_catalog", { payload });
  if (result.error) throw new Error(`Publish catalog: ${result.error.message.slice(0,240)}`);
  return result.data;
}
