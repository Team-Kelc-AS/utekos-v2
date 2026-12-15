import { KnowledgeJsonLd } from "@/components/knowledge/KnowledgeJsonLd";

export default function KnowledgeOverviewLayout({ children }: LayoutProps<"/uteguiden">) {
  return <><KnowledgeJsonLd />{children}</>;
}
