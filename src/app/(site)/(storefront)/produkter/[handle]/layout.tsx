import { notFound } from "next/navigation";
import { getProduct } from "@/lib/shopify/getProduct";
import ProductJsonLD from "./ProductJsonLD";

export default async function ProductLayout({ children, params }: LayoutProps<"/produkter/[handle]">) {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) notFound();

  return (
    <>
      <ProductJsonLD product={product} />
      {children}
    </>
  );
}
