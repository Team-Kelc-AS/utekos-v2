import { createHash } from "node:crypto";
import * as articleSourcesModule from "@/lib/ai-summary/articleSources.generated.json";
import { categories, categorySlugs, listingPath } from "@/lib/catalog/categories";
import { knowledgeArticleList } from "@/lib/knowledge/knowledgeArticles";
import { NBCC_PATH, nbccPage } from "@/lib/nbcc/content";
import {
  getProductPageContent,
  getProductPageDescriptionText,
  type ProductPageHandle,
} from "@/lib/products/content";
import { getProductSizeGuideContent } from "@/lib/products/getProductSizeGuideContent";
import { resolveProductSizeGuideFamily } from "@/lib/products/resolveProductSizeGuideFamily";
import { TECH_DOWN_FAQ_ITEMS } from "@/lib/products/techDownFaqItems";
import { absoluteUrl, productPath } from "@/lib/seo/site";
import { supportPages, type SupportPageKey } from "@/lib/seo/supportPages";

export type AiCatalogDocumentKind = "product" | "article" | "support" | "faq";

export interface AiCatalogDocument {
  readonly slug: string;
  readonly section: string;
  readonly kind: AiCatalogDocumentKind;
  readonly url: string;
  readonly title: string;
  readonly content: string;
  readonly metadata: Readonly<Record<string, unknown>>;
  readonly contentHash: string;
}

const ACTIVE_PRODUCT_HANDLES: readonly ProductPageHandle[] = [
  "utekos-techdown",
  "utekos-mikrofiber",
  "utekos-dun",
  "comfyrobe",
  "utekos-stapper",
];

function sha256(text: string): string {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function makeDoc(
  params: Omit<AiCatalogDocument, "contentHash">,
): AiCatalogDocument {
  const normalizedContent = params.content.replace(/\s+/g, " ").trim();
  const contentHash = sha256(
    `${params.slug}|${params.section}|${params.title}|${normalizedContent}`,
  );
  return {
    ...params,
    content: normalizedContent,
    contentHash,
  };
}

function splitLongArticle(text: string, maxChars = 1600): string[] {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter((paragraph) => paragraph.length >= 20);

  const chunks: string[] = [];
  let current = "";
  for (const paragraph of paragraphs) {
    if (current.length > 0 && current.length + paragraph.length + 2 > maxChars) {
      chunks.push(current);
      current = paragraph;
    } else {
      current = current ? `${current}\n\n${paragraph}` : paragraph;
    }
  }
  if (current.length >= 20) {
    chunks.push(current);
  }
  return chunks;
}

export function buildUtekosSemanticCorpus(): AiCatalogDocument[] {
  const docs: AiCatalogDocument[] = [];

  for (const handle of ACTIVE_PRODUCT_HANDLES) {
    const entry = getProductPageContent(handle);
    if (!entry) continue;
    const productTitle = entry.description.title;
    const url = absoluteUrl(productPath(handle));
    const overviewText = getProductPageDescriptionText(handle) ?? "";

    if (overviewText.length >= 20) {
      docs.push(
        makeDoc({
          slug: handle,
          section: "oversikt",
          kind: "product",
          url,
          title: `${productTitle} – Produktoversikt`,
          content: `${productTitle}: ${overviewText}`,
          metadata: { handle, productTitle },
        }),
      );
    }

    for (const accordion of entry.accordion ?? []) {
      const lines: string[] = [];
      for (const group of accordion.groups) {
        if (group.title) lines.push(`${group.title}:`);
        for (const row of group.rows ?? []) {
          lines.push(`${row.label}: ${row.value}.`);
        }
        for (const paragraph of group.paragraphs ?? []) {
          lines.push(paragraph);
        }
        for (const item of group.items ?? []) {
          lines.push(item);
        }
        if (group.note) {
          lines.push(`${group.note.title}: ${group.note.text}`);
        }
      }
      const sectionBody = lines.join(" ").replace(/\s+/g, " ").trim();
      if (sectionBody.length >= 20) {
        docs.push(
          makeDoc({
            slug: handle,
            section: accordion.id,
            kind: "product",
            url,
            title: `${productTitle} – ${accordion.title}`,
            content: `${productTitle} (${accordion.title}): ${sectionBody}`,
            metadata: { handle, productTitle, accordionId: accordion.id },
          }),
        );
      }
    }

    const family = resolveProductSizeGuideFamily(handle);
    const sizeGuide = getProductSizeGuideContent(family);
    if (sizeGuide.columns.length > 0 && sizeGuide.rows.length > 0) {
      const tableLines = sizeGuide.rows.map((row) => {
        const pairs = sizeGuide.columns.map(
          (col, index) => `${col}: ${row.values[index] ?? "—"}`,
        );
        return `${row.measurement} (${pairs.join(", ")})`;
      });
      const tipsLines = sizeGuide.sizeTips.map(
        (tip) => `${tip.heading} (${tip.heightGuide}): ${tip.fitGuidance.join(" ")}`,
      );
        docs.push(
          makeDoc({
            slug: handle,
            section: "storrelsesguide",
            kind: "product",
            url,
            title: `${productTitle} – Størrelsesguide og plaggmål`,
            content: `${productTitle} størrelser og mål. ${sizeGuide.description} ${tableLines.join(". ")}. ${tipsLines.join(" ")}`,
            metadata: { handle, productTitle, sizeFamily: family },
          }),
        );
      }

    if (handle === "utekos-techdown") {
      const faqText = TECH_DOWN_FAQ_ITEMS.map(
        (item) => `${item.question} ${item.answer}`,
      ).join(" ");
      docs.push(
        makeDoc({
          slug: handle,
          section: "faq",
          kind: "faq",
          url,
          title: `${productTitle} – Ofte stilte spørsmål (FAQ)`,
          content: `${productTitle} FAQ: ${faqText}`,
          metadata: { handle, productTitle, questionCount: TECH_DOWN_FAQ_ITEMS.length },
        }),
      );
    }
  }

  for (const slug of categorySlugs) {
    const category = categories[slug];
    docs.push(
      makeDoc({
        slug: `kategori-${slug}`,
        section: "oversikt",
        kind: "support",
        url: absoluteUrl(listingPath(slug)),
        title: `${category.label} – Utekos`,
        content: `${category.label}: ${category.description}`,
        metadata: { categorySlug: slug },
      }),
    );
  }

  docs.push(
    makeDoc({
      slug: "nbcc-medlemsfordel",
      section: "oversikt",
      kind: "support",
      url: absoluteUrl(NBCC_PATH),
      title: nbccPage.title,
      content: `${nbccPage.title}: ${nbccPage.description} Varmeplagg tilpasset camping- og bobilfolk i Norsk Bobil og Caravan Club.`,
      metadata: { partner: "NBCC" },
    }),
  );

  for (const key of Object.keys(supportPages) as SupportPageKey[]) {
    const page = supportPages[key];
    const extraPolicyFacts =
      key === "shippingReturns"
        ? " Ordinær frakt i Norge koster 99 kr under 999 kr og er gratis fra 999 kr. 14 dagers angrerett, utvidet returfrist til jul og gratis størrelsesbytte."
        : "";
    docs.push(
      makeDoc({
        slug: `support-${key.replace(/[A-Z]/g, letter => "-" + letter.toLowerCase())}`,
        section: "oversikt",
        kind: "support",
        url: absoluteUrl(page.path),
        title: page.title,
        content: `${page.title}: ${page.description}${extraPolicyFacts}`,
        metadata: { supportKey: key },
      }),
    );
  }

  const moduleRecord = articleSourcesModule as unknown as Record<string, unknown>;
  const rawSources = (
    typeof moduleRecord.default === "object" && moduleRecord.default !== null
      ? moduleRecord.default
      : moduleRecord
  ) as Readonly<Record<string, string>>;
  for (const article of knowledgeArticleList) {
    const url = absoluteUrl(article.path);
    const overviewContent = [
      article.title,
      article.description,
      `Temaer: ${article.topics.join(", ")}.`,
      article.learnings.length > 0
        ? ` sentrale spørsmål: ${article.learnings.join(" ")}`
        : "",
    ]
      .filter(Boolean)
      .join(" ");

    docs.push(
      makeDoc({
        slug: `uteguiden/${article.slug}`,
        section: "ingress",
        kind: "article",
        url,
        title: article.title,
        content: overviewContent,
        metadata: { articleSlug: article.slug, topics: article.topics },
      }),
    );

    const bodyText = rawSources[article.slug];
    if (bodyText) {
      const chunks = splitLongArticle(bodyText, 1600);
      chunks.forEach((chunk, index) => {
        docs.push(
          makeDoc({
            slug: `uteguiden/${article.slug}`,
            section: `del-${index + 1}`,
            kind: "article",
            url,
            title: `${article.title} (Del ${index + 1})`,
            content: `${article.title}: ${chunk}`,
            metadata: {
              articleSlug: article.slug,
              chunkIndex: index + 1,
              totalChunks: chunks.length,
            },
          }),
        );
      });
    }
  }

  return docs;
}
