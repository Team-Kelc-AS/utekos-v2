import "server-only";
import RouteJsonLd from "@/components/RouteJsonLd";

import {
  buildKnowledgeJsonLd,
  buildKnowledgeOverviewJsonLd,
  serializeKnowledgeJsonLd,
} from "@/lib/knowledge/buildKnowledgeJsonLd";

import { knowledgeOverview, type KnowledgeArticle } from "@/lib/knowledge/knowledgeArticles";

export function KnowledgeJsonLd({ article }: { article?: KnowledgeArticle }) {
  const graph = article
    ? buildKnowledgeJsonLd(article)
    : buildKnowledgeOverviewJsonLd();
  return (
    <RouteJsonLd
      path={article?.path ?? knowledgeOverview.path}
      id={article ? `knowledge-${article.slug}` : "knowledge-overview"}
      json={serializeKnowledgeJsonLd(graph)}
    />
  );
}
