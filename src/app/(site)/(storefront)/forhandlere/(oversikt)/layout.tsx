import RouteJsonLd from "@/components/RouteJsonLd";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";
import { retailerOverviewStructuredData } from "@/lib/retailers/structured-data";

export default function RetailerOverviewLayout({ children }: LayoutProps<"/forhandlere">) {
  return (
    <>
      <RouteJsonLd path="/forhandlere" json={serializeJsonLd(retailerOverviewStructuredData())} />
      {children}
    </>
  );
}
