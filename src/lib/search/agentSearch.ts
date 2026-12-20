import { filterSearchGroups } from "./filter";
import type { SearchGroup, SearchItem } from "./types";

const NORWEGIAN_STOPWORDS = new Set([
  "og", "i", "jeg", "det", "at", "en", "et", "den", "til", "er", "som", "på",
  "de", "med", "han", "av", "ikke", "ikkje", "der", "så", "var", "meg", "seg",
  "men", "ett", "har", "om", "vi", "min", "mitt", "ha", "hadde", "hun", "nå",
  "over", "da", "ved", "fra", "du", "ut", "sin", "dem", "oss", "opp", "man",
  "kan", "hans", "hvor", "eller", "hva", "skal", "selv", "sjøl", "her", "alle",
  "vil", "bli", "ble", "blitt", "kunne", "inn", "når", "være", "kom", "noen",
  "noe", "ville", "dere", "deres", "kun", "ja", "etter", "ned", "skulle",
  "denne", "for", "deg", "si", "sine", "sitt", "mot", "å", "meget", "hvorfor",
  "dette", "disse", "uten", "hvordan", "ingen", "din", "ditt", "blir", "samme",
  "hvilken", "hvilke", "sånn", "inni", "mellom", "vår", "hver", "hvem", "vors",
  "hvis", "både", "bare", "enn", "fordi", "før", "mange", "også", "slik",
  "vært", "være", "passer", "best", "finnes", "anbefaler", "trenger", "ønsker",
]);

function normalizeText(value: string): string {
  return value
    .toLocaleLowerCase("nb-NO")
    .normalize("NFC")
    .replace(/[™®©]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function stemNorwegianToken(token: string): string {
  if (token.length <= 3) return token;
  const suffixes = [
    "ene", "ane", "het", "else", "ing", "en", "et", "er", "ar", "te", "de", "a", "e",
  ];
  for (const suffix of suffixes) {
    if (token.length - suffix.length >= 3 && token.endsWith(suffix)) {
      return token.slice(0, -suffix.length);
    }
  }
  return token;
}

export function tokenizeNorwegianQuery(query: string): string[] {
  const tokens = normalizeText(query)
    .split(/[\s-]+/)
    .filter((token) => token.length >= 2 && !NORWEGIAN_STOPWORDS.has(token));
  return [...new Set(tokens)];
}

/**
 * Norsk BM25-inspirert og stamme-tolerant rangerer for AI-assistentens produktsøk.
 * Bevarer eksakte treff fra filterSearchGroups øverst, men unngår 0-treff når brukeren
 * eller språkmodellen sender naturlige setninger som "noe vanntett og varmt etter isbad".
 */
export function rankSearchItemsForAgent(
  groups: SearchGroup[],
  query: string,
  limit = 10,
): SearchItem[] {
  const boundedLimit = Math.max(1, Math.min(limit, 20));
  const allItems = groups.flatMap((group) => group.items);
  if (allItems.length === 0) return [];

  const strictMatches = filterSearchGroups(groups, query).flatMap((group) => group.items);
  const strictSet = new Set(strictMatches.map((item) => item.href));

  const queryTokens = tokenizeNorwegianQuery(query);
  if (queryTokens.length === 0) {
    return (strictMatches.length > 0 ? strictMatches : allItems).slice(0, boundedLimit);
  }
  const queryStems = queryTokens.map(stemNorwegianToken);

  const docData = allItems.map((item) => {
    const titleNorm = normalizeText(item.title);
    const bodyNorm = normalizeText(item.keywords.join(" "));
    const titleTokens = titleNorm.split(/[\s-]+/).filter(Boolean);
    const bodyTokens = bodyNorm.split(/[\s-]+/).filter(Boolean);
    const titleStems = new Set(titleTokens.map(stemNorwegianToken));
    const bodyStems = new Set(bodyTokens.map(stemNorwegianToken));
    return { item, titleNorm, bodyNorm, titleStems, bodyStems, length: titleTokens.length + bodyTokens.length };
  });

  const avgDocLength =
    docData.reduce((sum, doc) => sum + doc.length, 0) / Math.max(1, docData.length);

  const stemDocFreq = new Map<string, number>();
  for (const stem of queryStems) {
    let df = 0;
    for (const doc of docData) {
      if (doc.titleStems.has(stem) || doc.bodyStems.has(stem) || doc.bodyNorm.includes(stem)) {
        df += 1;
      }
    }
    stemDocFreq.set(stem, df);
  }

  const N = docData.length;
  const k1 = 1.2;
  const b = 0.75;

  const scored = docData
    .map((doc) => {
      let score = strictSet.has(doc.item.href) ? 10.0 : 0.0;

      for (let i = 0; i < queryTokens.length; i += 1) {
        const raw = queryTokens[i]!;
        const stem = queryStems[i]!;
        const df = stemDocFreq.get(stem) ?? 0;
        const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));

        let tf = 0;
        if (doc.titleNorm.includes(raw)) tf += 4.0;
        else if (doc.titleStems.has(stem)) tf += 3.0;

        if (doc.bodyNorm.includes(raw)) tf += 2.0;
        else if (doc.bodyStems.has(stem) || (stem.length >= 4 && doc.bodyNorm.includes(stem))) {
          tf += 1.25;
        }

        if (tf > 0) {
          const normFactor = k1 * (1 - b + b * (doc.length / Math.max(1, avgDocLength)));
          score += idf * ((tf * (k1 + 1)) / (tf + normFactor));
        }
      }

      return { item: doc.item, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, "nb-NO"));

  return scored.slice(0, boundedLimit).map((entry) => entry.item);
}
