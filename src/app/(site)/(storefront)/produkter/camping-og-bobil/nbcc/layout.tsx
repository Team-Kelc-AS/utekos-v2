import RouteJsonLd from "@/components/RouteJsonLd";
import { NBCC_PATH } from "@/lib/nbcc/content";
import { nbccStructuredData } from "@/lib/nbcc/structuredData";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";

export default function NbccLayout({ children }: LayoutProps<"/produkter/camping-og-bobil/nbcc">) {
  return (
    <>
      <RouteJsonLd path={NBCC_PATH} json={serializeJsonLd(nbccStructuredData())} />
      {children}
    </>
  );
}
