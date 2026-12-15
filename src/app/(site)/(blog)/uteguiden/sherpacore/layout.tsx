import type { ReactNode } from "react";
import { KnowledgeJsonLd } from "@/components/knowledge/KnowledgeJsonLd";
import { buildKnowledgeMetadata } from "@/lib/knowledge/buildKnowledgeMetadata";
import { knowledgeArticles } from "@/lib/knowledge/knowledgeArticles";
export const metadata = buildKnowledgeMetadata(knowledgeArticles.sherpaCore);

export default function ArticleLayout({ children }: { children: ReactNode }) {
  return <><KnowledgeJsonLd article={knowledgeArticles.sherpaCore} />{children}</>;
}
