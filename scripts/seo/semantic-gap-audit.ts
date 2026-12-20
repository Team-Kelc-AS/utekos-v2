import { UTEKOS_BUYER_BENCHMARK_QUERIES } from "../../src/lib/ai-catalog/benchmarkQueries";
import {
  buildUtekosSemanticCorpus,
  type AiCatalogDocument,
} from "../../src/lib/ai-catalog/corpus";
import {
  GEMINI_EMBEDDING_DIMENSION,
  GEMINI_EMBEDDING_MODEL,
  buildLocalHybridVector,
  cosineSimilarity,
  embedBatchWithGemini,
  embeddingCredentials,
} from "../../src/lib/ai-catalog/embeddings";
import { stemNorwegianToken, tokenizeNorwegianQuery } from "../../src/lib/search/agentSearch";

interface AuditResult {
  readonly key: string;
  readonly cluster: string;
  readonly query: string;
  readonly expectedSlugs: readonly string[];
  readonly topSlug: string;
  readonly topSection: string;
  readonly topTitle: string;
  readonly topUrl: string;
  readonly cosineScore: number;
  readonly hybridScore: number;
  readonly hitAt1: boolean;
  readonly hitAt3: boolean;
  readonly isGap: boolean;
}

function lexicalOverlapScore(query: string, doc: AiCatalogDocument): number {
  const qStems = tokenizeNorwegianQuery(query).map(stemNorwegianToken);
  if (qStems.length === 0) return 0;
  const docStems = new Set(
    tokenizeNorwegianQuery(`${doc.title} ${doc.content}`).map(stemNorwegianToken),
  );
  let hits = 0;
  for (const stem of qStems) {
    if (docStems.has(stem)) hits += 1;
  }
  return hits / qStems.length;
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const useGemini = args.has("--gemini");
  const syncSupabase = args.has("--sync-supabase");
  const asJson = args.has("--json");

  const credentials = useGemini ? embeddingCredentials() : { apiKey: "" };

  const corpus = buildUtekosSemanticCorpus();
  const modeLabel = useGemini
    ? `Gemini (${GEMINI_EMBEDDING_MODEL}, ${GEMINI_EMBEDDING_DIMENSION}d L2-normalisert)`
    : `Lokal deterministisk hybrid-baseline (${GEMINI_EMBEDDING_DIMENSION}d norsk stamme + trigram)`;

  const docVectors = useGemini
    ? await embedBatchWithGemini(
        corpus.map((doc) => ({ text: doc.content, title: doc.title })),
        {
          ...credentials,
          taskType: "RETRIEVAL_DOCUMENT",
          dimension: GEMINI_EMBEDDING_DIMENSION,
        },
      )
    : corpus.map((doc) => buildLocalHybridVector(`${doc.title} ${doc.content}`));

  const queryVectors = useGemini
    ? await embedBatchWithGemini(
        UTEKOS_BUYER_BENCHMARK_QUERIES.map((q) => ({ text: q.query })),
        {
          ...credentials,
          taskType: "RETRIEVAL_QUERY",
          dimension: GEMINI_EMBEDDING_DIMENSION,
        },
      )
    : UTEKOS_BUYER_BENCHMARK_QUERIES.map((q) => buildLocalHybridVector(q.query));

  const gapThreshold = useGemini ? 0.68 : 0.36;
  const results: AuditResult[] = [];

  for (let qi = 0; qi < UTEKOS_BUYER_BENCHMARK_QUERIES.length; qi += 1) {
    const bench = UTEKOS_BUYER_BENCHMARK_QUERIES[qi]!;
    const qVec = queryVectors[qi]!;

    const ranked = corpus
      .map((doc, di) => {
        const cos = cosineSimilarity(qVec, docVectors[di]!);
        const lex = lexicalOverlapScore(bench.query, doc);
        const hybrid = cos * 0.72 + lex * 0.28;
        return { doc, cos, hybrid };
      })
      .sort((a, b) => b.hybrid - a.hybrid);

    const top = ranked[0]!;
    const top3Slugs = new Set(ranked.slice(0, 3).map((item) => item.doc.slug));
    const hitAt1 = bench.expectedSlugs.includes(top.doc.slug);
    const hitAt3 = bench.expectedSlugs.some((slug) => top3Slugs.has(slug));
    const metricForGap = useGemini ? top.cos : top.hybrid;

    results.push({
      key: bench.key,
      cluster: bench.cluster,
      query: bench.query,
      expectedSlugs: bench.expectedSlugs,
      topSlug: top.doc.slug,
      topSection: top.doc.section,
      topTitle: top.doc.title,
      topUrl: top.doc.url,
      cosineScore: Number(top.cos.toFixed(4)),
      hybridScore: Number(top.hybrid.toFixed(4)),
      hitAt1,
      hitAt3,
      isGap: metricForGap < gapThreshold || !hitAt3,
    });
  }

  if (syncSupabase) {
    if (!useGemini) {
      throw new Error(
        "--sync-supabase krever --gemini slik at ekte gemini-embedding-001-vektorer lagres i ai_catalog.",
      );
    }
    const { syncCatalog } = await import("../../src/lib/ai-catalog/syncCatalog");
    const synced = await syncCatalog({ corpus, docVectors, queryVectors });
    if (!asJson) console.log("Supabase", synced);
  }

  const hitsAt1 = results.filter((r) => r.hitAt1).length;
  const hitsAt3 = results.filter((r) => r.hitAt3).length;
  const gaps = results.filter((r) => r.isGap);

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          mode: modeLabel,
          corpusChunks: corpus.length,
          totalQueries: results.length,
          recallAt1: Number((hitsAt1 / results.length).toFixed(4)),
          recallAt3: Number((hitsAt3 / results.length).toFixed(4)),
          gapCount: gaps.length,
          gaps,
          results,
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log(`# Utekos GEO & Semantisk Gap-revisjon\n`);
  console.log(`| Metrikk | Verdi |`);
  console.log(`| --- | --- |`);
  console.log(`| Modus | ${modeLabel} |`);
  console.log(`| Indekserte korpus-seksjoner | ${corpus.length} |`);
  console.log(`| Evaluerte kjøperspørsmål | ${results.length} |`);
  console.log(`| Treff på 1. plass (Recall@1) | ${hitsAt1} / ${results.length} (${((hitsAt1 / results.length) * 100).toFixed(1)} %) |`);
  console.log(`| Treff i topp 3 (Recall@3) | ${hitsAt3} / ${results.length} (${((hitsAt3 / results.length) * 100).toFixed(1)} %) |`);
  console.log(`| Identifiserte semantiske hull | ${gaps.length} |\n`);

  if (gaps.length > 0) {
    console.log(`## Lavest scorende spørsmål / Semantiske hull\n`);
    console.log(`| Klynge | Kjøperspørsmål | Beste treff | Hybrid-score | Cosinus | Topp-3 treff |`);
    console.log(`| --- | --- | --- | --- | --- | --- |`);
    for (const gap of [...gaps].sort((a, b) => a.hybridScore - b.hybridScore)) {
      console.log(
        `| ${gap.cluster} | ${gap.query} | ${gap.topSlug} (${gap.topSection}) | ${gap.hybridScore} | ${gap.cosineScore} | ${gap.hitAt3 ? "Ja" : "Nei"} |`,
      );
    }
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
