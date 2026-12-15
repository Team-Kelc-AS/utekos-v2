import { googleSansFlex } from '@/lib/fonts';
import styles from './knowledgeArticle.module.css';
export default function KnowledgeLayout({ children }: LayoutProps<"/uteguiden">) {
  return <div className={`${googleSansFlex.variable} ${styles.page}`}>{children}</div>;
}
