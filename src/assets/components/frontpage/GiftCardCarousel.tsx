import 'server-only';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { GiftCardSlides } from './GiftCardSlides';
import { giftCardArtwork } from '@/lib/catalog/giftCardArtwork';
import { googleSansFlex } from '@/lib/fonts';
import { giftCardValueLabel } from '@/lib/products/giftCard';
import { variantHref } from '@/lib/products/variants';
import { productCommerce } from '@/lib/shopify/commerce';
import type { ProductCardData } from '@/lib/shopify/getProductCards';
import styles from './GiftCardCarousel.module.css';

export function GiftCardCarousel({ cards }: { cards: ProductCardData[] }) {
  if (!cards.length) return null;

  const items = cards.map(({ product, variant }, index) => ({
    product,
    variant,
    href: variantHref(product.handle, variant, product.variants.nodes),
    artwork: giftCardArtwork[index % giftCardArtwork.length],
  }));
  const pair = items.find(({ variant }) => variant.title === 'Par-rabatt');
  const middle = Math.floor(items.length / 2);
  if (pair) {
    items.splice(items.indexOf(pair), 1);
    items.splice(middle, 0, pair);
  }

  return (
    <section
      aria-labelledby="home-gift-cards"
      className={`${googleSansFlex.variable} ${styles.section}`}
      data-tracking-route="/"
      data-tracking-list="home-gift-cards"
      data-tracking-list-name="Gavekort fra Utekos"
    >
      <div className={styles.intro}>
        <h2 id="home-gift-cards">Gavekort fra Utekos</h2>
        {pair && (
          <Link href={pair.href} prefetch={false} className={styles.offer}>
            Kjøp gavekortet Par-rabatt og få{' '}
            <strong className="text-signature-copper">2 gratis Utekos Stapper™</strong>
          </Link>
        )}
      </div>
      <GiftCardSlides startIndex={pair ? middle : 0}>
        {items.map(({ product, variant, artwork, href }) => (
          <Link
            key={variant.id}
            href={href}
            prefetch={false}
            className={`group ${styles.card}`}
            data-product-card={variant.id}
            data-tracking-commerce={JSON.stringify(productCommerce(product, variant))}
          >
            <Image
              src={artwork.src}
              alt={artwork.alt}
              width={1254}
              height={1254}
              sizes="(min-width: 1440px) 432px, (min-width: 768px) 31vw, 67vw"
            />
            <span>
              <span className="group-hover:text-signature-copper">{giftCardValueLabel(variant)}</span>
              <ArrowUpRight size={20} aria-hidden />
            </span>
          </Link>
        ))}
      </GiftCardSlides>
    </section>
  );
}
