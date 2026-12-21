import "server-only";

import { toolDefinition } from "@tanstack/ai";
import { z } from "zod";
import { catalogClient } from "./catalogClient";
import {
  embedBatchWithGemini,
  embeddingCredentials,
  formatPgVectorLiteral,
} from "./embeddings";

// OpenAI-standard read-only tool pair for product knowledge (search + fetch).
// The model only sends a query/id; embedding and database access stay here.
// https://developers.openai.com/api/docs/mcp

const SEARCH_LIMIT = 8;
const MIN_COSINE_SIMILARITY = 0.55;
const FETCH_TEXT_LIMIT = 12_000;
const EMBED_TIMEOUT_MS = 10_000;

// Mirrors hybridProductSearch: never embed obvious personal data.
const PERSONAL_DATA_PATTERN = /@|https?:|\d{5}|(?:\d[ -]?){8}/i;

export interface ProductKnowledgeRow {
  slug: string;
  section: string;
  kind: string;
  url: string;
  title: string;
  content: string;
  cosine_similarity?: number;
}

export interface ProductKnowledgeDocument {
  slug: string;
  section: string;
  kind: string;
  url: string;
  title: string;
  content: string;
  updated_at: string;
}

export interface ProductKnowledgeDeps {
  embedQuery: (query: string, signal: AbortSignal) => Promise<number[]>;
  match: (
    query: string,
    embedding: number[],
    signal: AbortSignal,
  ) => Promise<ProductKnowledgeRow[]>;
  fetchDocument: (
    slug: string,
    section: string,
  ) => Promise<ProductKnowledgeDocument | null>;
}

export function documentId(slug: string, section: string): string {
  return `${slug}::${section}`;
}

export function parseDocumentId(id: string): { slug: string; section: string } {
  const sep = id.indexOf("::");
  if (sep <= 0 || sep === id.length - 2) throw new Error("Invalid document id");
  return { slug: id.slice(0, sep), section: id.slice(sep + 2) };
}

const defaultDeps: ProductKnowledgeDeps = {
  async embedQuery(query, signal) {
    const [embedding] = await embedBatchWithGemini([{ text: query }], {
      ...embeddingCredentials(),
      taskType: "RETRIEVAL_QUERY",
      signal,
    });
    if (!embedding) throw new Error("Embedding unavailable");
    return embedding;
  },
  async match(query, embedding, signal) {
    const { data, error } = await catalogClient()
      .rpc("match_utekos_catalog_hybrid", {
        p_query_text: query,
        p_query_embedding: formatPgVectorLiteral(embedding),
        p_match_count: SEARCH_LIMIT,
        p_filter_kind: null,
      })
      .abortSignal(signal);
    if (error || !Array.isArray(data)) throw new Error("Catalog search unavailable");
    return data as ProductKnowledgeRow[];
  },
  async fetchDocument(slug, section) {
    const { data, error } = await catalogClient().rpc("get_utekos_catalog_document", {
      p_slug: slug,
      p_section: section,
    });
    if (error) throw new Error("Catalog fetch unavailable");
    const row = Array.isArray(data) ? data[0] : data;
    return (row as ProductKnowledgeDocument | undefined) ?? null;
  },
};

export async function searchProductKnowledge(
  query: string,
  deps: ProductKnowledgeDeps = defaultDeps,
) {
  const trimmed = query.trim();
  if (!trimmed || PERSONAL_DATA_PATTERN.test(trimmed)) return { results: [] };
  const signal = AbortSignal.timeout(EMBED_TIMEOUT_MS);
  const embedding = await deps.embedQuery(trimmed, signal);
  const rows = await deps.match(trimmed, embedding, signal);
  return {
    results: rows
      .filter(
        (row) =>
          typeof row.slug === "string" &&
          typeof row.section === "string" &&
          typeof row.title === "string" &&
          typeof row.url === "string" &&
          row.url.startsWith("https://") &&
          (row.cosine_similarity === undefined || row.cosine_similarity >= MIN_COSINE_SIMILARITY),
      )
      .map((row) => ({
        id: documentId(row.slug, row.section),
        title: row.title,
        url: row.url,
      })),
  };
}

export async function fetchProductKnowledge(
  id: string,
  deps: ProductKnowledgeDeps = defaultDeps,
) {
  const { slug, section } = parseDocumentId(id);
  const doc = await deps.fetchDocument(slug, section);
  if (!doc) throw new Error("Document not found");
  return {
    id,
    title: doc.title,
    text: doc.content.slice(0, FETCH_TEXT_LIMIT),
    url: doc.url,
    metadata: {
      kind: doc.kind,
      slug: doc.slug,
      section: doc.section,
      updated_at: String(doc.updated_at),
      truncated: doc.content.length > FETCH_TEXT_LIMIT ? "true" : "false",
    },
  };
}

const searchDef = toolDefinition({
  name: "search",
  description:
    "Use this when answering questions about Utekos products, materials, sizing, care, shipping, returns or guides. Searches the verified Utekos knowledge corpus and returns matching documents with id, title and url. Call fetch with a result id before answering from it.",
  inputSchema: z.object({
    query: z.string().trim().min(1).max(500),
  }),
  outputSchema: z.object({
    results: z.array(
      z.object({ id: z.string(), title: z.string(), url: z.string() }),
    ),
  }),
  metadata: {
    title: "Search Utekos product knowledge",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
});

const fetchDef = toolDefinition({
  name: "fetch",
  description:
    "Use this to retrieve the full text of one document returned by search, so the answer can be grounded in it and cite its url.",
  inputSchema: z.object({
    id: z.string().trim().min(1).max(300),
  }),
  outputSchema: z.object({
    id: z.string(),
    title: z.string(),
    text: z.string(),
    url: z.string(),
    metadata: z.record(z.string(), z.string()).optional(),
  }),
  metadata: {
    title: "Fetch Utekos document",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
});

export function createProductKnowledgeTools(deps: ProductKnowledgeDeps = defaultDeps) {
  return [
    searchDef.server(async ({ query }) => searchProductKnowledge(query, deps)),
    fetchDef.server(async ({ id }) => fetchProductKnowledge(id, deps)),
  ] as const;
}
