import RouteJsonLd from "@/components/RouteJsonLd";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";
import { dealerStructuredData } from "@/lib/retailers/structured-data";

export default function BecomeDealerLayout({ children }: LayoutProps<"/bli-forhandler">) {
  return (
    <>
      <RouteJsonLd path="/bli-forhandler" json={serializeJsonLd(dealerStructuredData())} />
      {children}
    </>
  );
}
