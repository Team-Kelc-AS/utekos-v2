import { ArrowUpRight } from "lucide-react";
import { cacheLife } from "next/cache";
import { z } from "zod";
import { formatMoney } from "@/lib/products/money";

const giftCardProduct = z.object({
  handle: z.literal("gavekort"),
  variants: z.array(z.object({
    id: z.number().int().positive(),
    available: z.boolean(),
    price: z.number().int().positive(),
  })),
});

// Gift cards are published on Shopify's Online Store channel.
async function getGiftCards() {
  "use cache";
  cacheLife("minutes");
  const response = await fetch("https://kasse.utekos.no/products/gavekort.js?currency=NOK", {
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) throw new Error(`Gavekort: Shopify svarte med ${response.status}`);
  const product = giftCardProduct.parse(await response.json());
  return product.variants.filter(variant => variant.available);
}

export async function ChristmasGiftCards() {
  let cards: Awaited<ReturnType<typeof getGiftCards>> = [];
  try {
    cards = await getGiftCards();
  } catch (error) {
    console.error("Kunne ikke hente gavekortene til julekampanjen", error);
  }
  return (
    <section id="gavekort" className="christmas-gift-cards" aria-labelledby="gavekort-tittel">
      <div className="container mx-auto px-4">
        <h2 id="gavekort-tittel">Gavekort fra Utekos</h2>
        {cards.length ? (
          <>
            <p>Velg beløpet du vil gi, så kan mottakeren velge selv.</p>
            <ul>
              {cards.map(card => {
                const amount = formatMoney({ amount: String(card.price / 100), currencyCode: "NOK" });
                return (
                  <li key={card.id}>
                    <a className="christmas-gift-card" href={`https://kasse.utekos.no/cart/${card.id}:1?channel=buy_button`}
                      aria-label={`Kjøp gavekort på ${amount}`}>
                      <span className="christmas-gift-wordmark" aria-hidden="true" />
                      <span className="christmas-gift-value">{amount}</span>
                      <span className="christmas-gift-link">Kjøp gavekort <ArrowUpRight size={18} aria-hidden="true" /></span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </>
        ) : <p>Gavekortene er midlertidig utilgjengelige.</p>}
      </div>
    </section>
  );
}
