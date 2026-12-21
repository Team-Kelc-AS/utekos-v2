import { getVercelOidcToken } from "@vercel/oidc";
import { createHash } from "node:crypto";
import { createGateway, embedMany } from "ai";
import { catalogClient } from "./catalogClient";
import type { AiCatalogDocument } from "./corpus";

const pro = "cohere/embed-v5.0-pro";
const fast = "cohere/embed-v5.0-fast";
const dimension = 1536;
async function vectors(values: string[], query: boolean, abortSignal: AbortSignal) {
  const apiKey = process.env.VERCEL === "1" ? await getVercelOidcToken() : process.env.AI_GATEWAY_API_KEY;
  if (!apiKey) throw new Error("Missing AI Gateway key");
  const { embeddings } = await embedMany({
    model: createGateway({ apiKey }).embeddingModel(query ? fast : pro),
    values, abortSignal, maxRetries: query ? 0 : 1,
    providerOptions: { cohere: { inputType: query ? "search_query" : "search_document", outputDimension: dimension } },
  });
  if (embeddings.length !== values.length) throw new Error("Incomplete Cohere batch");
  return embeddings.map(raw => {
    // Embed 5 Matryoshka: normalize the same prefix if Gateway returns full size.
    const v = raw.length === 2048 ? raw.slice(0, dimension) : raw;
    const length = Math.hypot(...v);
    if (v.length !== dimension || !Number.isFinite(length) || !length) throw new Error(`Invalid Cohere vector dimension ${v.length}`);
    return v.map(x => x / length);
  });
}

export async function syncCohereProducts(corpus: AiCatalogDocument[]) {
  const docs = corpus.filter(d => d.kind === "product").map(d => ({
    slug: d.slug, section: d.section, content_hash: d.contentHash, text: [d.title, d.section, d.content].join("\n"),
  }));
  if (!docs.length) throw new Error("Missing products");
  const db = catalogClient();
  const {data: previous, error} = await db.rpc("utekos_cohere5_revision");
  if (error) throw new Error("Cannot read Cohere revision");
  const revision = createHash("sha256").update(JSON.stringify([pro, dimension, docs])).digest("hex");
  if (previous === revision) return;
  const rows = [];
  for (let i = 0; i < docs.length; i += 32) {
    const slice = docs.slice(i, i + 32);
    const batch = await vectors(slice.map(d => d.text), false, AbortSignal.timeout(45000));
    rows.push(...slice.map(({slug, section, content_hash}, j) => ({slug, section, content_hash, embedding: batch[j]})));
  }
  const result = await db.rpc("publish_utekos_cohere5", {p_previous: previous, p_revision: revision, p_rows: rows});
  if (result.error) throw new Error(`Cohere publication failed ${result.error.code}`);
}

export async function matchCohereProducts(query: string, signal: AbortSignal) {
  const [v] = await vectors([query], true, signal);
  const {data, error} = await catalogClient().rpc("match_utekos_cohere5", {
    p_query: JSON.stringify(v), p_text: query,
  }).abortSignal(signal);
  if (error || !Array.isArray(data)) throw new Error("Cohere index unavailable");
  return data;
}
