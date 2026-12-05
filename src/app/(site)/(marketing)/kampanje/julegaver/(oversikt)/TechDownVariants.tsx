import Image from "next/image";
import Link from "next/link";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { formatMoney } from "@/lib/products/money";
import { publicVariants, variantHref } from "@/lib/products/variants";
import { getProduct } from "@/lib/shopify/getProduct";
import { ChristmasCampaignJsonLd } from "./ChristmasCampaignJsonLd";

export async function TechDownVariants() {
  const product = await getProduct("utekos-techdown");
  const variants = product ? publicVariants(product) : [];
  if (!product || !variants.length) {
    return <p className="text-center">Ingen TechDown-varianter tilgjengelige akkurat nå.</p>;
  }
  const cards = variants.map(variant => ({
    id: variant.id,
    title: variant.title,
    href: variantHref(product.handle, variant, variants),
    image: variant.image ?? product.images.nodes[0],
    price: variant.price,
    available: variant.availableForSale,
  }));

  return (
    <>
      <ChristmasCampaignJsonLd variants={cards} />
      <h2 id="techdown-varianter" className="mb-8 text-center font-google-sans text-3xl font-extrabold">
        Velg din Utekos TechDown™
      </h2>
      <Carousel aria-labelledby="techdown-varianter" opts={{ align: "start" }}>
        <CarouselContent>
          {cards.map(card => (
            <CarouselItem key={card.id} className="basis-[88%] sm:basis-1/2 lg:basis-1/3">
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card">
                {card.image && (
                  <div className="christmas-product-photo relative aspect-[4/5] overflow-hidden">
                    <Image src={card.image.url} alt={card.image.altText ?? card.title} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 88vw" className={card.image.url.split("?")[0].endsWith("/Svale_64.webp") ? "christmas-crop-svale object-contain" : "object-contain"} />
                  </div>
                )}
                <div className="christmas-variant-details flex flex-1 flex-col gap-3 p-5">
                  <h3 className="text-xl font-bold">{card.title}</h3>
                  <p>{formatMoney(card.price)}</p>
                  <Link href={card.href} prefetch={false} aria-label={`${card.available ? "Kjøp" : "Se"} TechDown – ${card.title}`}
                    className="christmas-purchase mt-auto rounded-lg px-4 py-3 text-center font-semibold">
                    {card.available ? "Kjøp TechDown" : "Utsolgt · Se variant"}
                  </Link>
                </div>
              </article>
            </CarouselItem>
          ))}
        </CarouselContent>
        {cards.length > 1 && (
          <div className="mt-5 flex justify-center gap-3">
            <CarouselPrevious aria-label="Forrige variant" className="static m-0 size-11" />
            <CarouselNext aria-label="Neste variant" className="static m-0 size-11" />
          </div>
        )}
      </Carousel>
    </>
  );
}
