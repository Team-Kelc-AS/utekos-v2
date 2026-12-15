import RouteJsonLd from "@/components/RouteJsonLd";
import { serializeJsonLd } from "@/lib/seo/JSON-LD/serializeJsonLd";
import { getRetailer, retailerPath } from "@/lib/retailers";
import { retailerStructuredData } from "@/lib/retailers/structured-data";

export default async function RetailerLayout({ children, params }: LayoutProps<"/forhandlere/[slug]">) {
  const retailer = getRetailer((await params).slug);
  if (!retailer) return children;
  return (
    <>
      <RouteJsonLd path={retailerPath(retailer)} json={serializeJsonLd(retailerStructuredData(retailer))} />
      {children}
    </>
  );
}
