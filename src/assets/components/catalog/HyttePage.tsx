import "server-only";
import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { CategoryRelatedGuides } from "@/components/knowledge/RelatedContent";
import { categories, listingPath } from "@/lib/catalog/categories";
import { hytteContent } from "@/lib/catalog/hytteContent";
import { absoluteUrl } from "@/lib/seo/site";
import {
  buildRobotsMetadata,
  buildWebsiteSocialMetadata,
} from "@/lib/seo/siteMetadata";
import { getHytteCards } from "./getHytteCards";
import { readCategoryListing, type CategoryPageProps } from "./CategoryPage";
import { CategoryNavigation } from "./CategoryNavigation";
import { HytteProductCard } from "./HytteProductCard";
import { HytteProductCarousel } from "./HytteProductCarousel";
import styles from "./hytte.module.css";
import SmartAlternativeSection from "./SmartAlternativeSelection";

const readHytte = cache(
  async (searchParams: CategoryPageProps["searchParams"]) => {
    const listing = await readCategoryListing("hytte", searchParams);
    return { ...listing, cards: await getHytteCards(listing.products) };
  },
);

export async function getHytteMetadata(
  searchParams: CategoryPageProps["searchParams"],
): Promise<Metadata> {
  const { cards, page } = await readHytte(searchParams);
  const title = `${hytteContent.title}${page > 1 ? ` – side ${page}` : ""}`;
  const canonical = absoluteUrl(listingPath("hytte", page));
  return {
    title,
    description: hytteContent.description,
    alternates: { canonical },
    ...buildWebsiteSocialMetadata(
      `${title} | Utekos`,
      hytteContent.description,
      canonical,
    ),
    robots: buildRobotsMetadata(cards.length > 0),
  };
}

export async function HyttePage({ searchParams }: CategoryPageProps) {
  const { cards, page, hasNextPage } = await readHytte(searchParams);
  return (
    <div className={styles.page} data-tracking-route={listingPath("hytte")}>
      <div className={styles.container}>
        <Breadcrumbs
          items={[
            { label: "Forsiden", href: "/" },
            { label: "Produkter", href: "/produkter" },
            { label: categories.hytte.label },
          ]}
        />
        <header className={styles.intro}>
          <h1>{hytteContent.heading}</h1>
          <p>{hytteContent.intro}</p>
        </header>
        <section
          aria-labelledby="hytte-products"
          data-tracking-category="hytte"
          data-tracking-category-name="Varmeplagg til hytta"
          data-tracking-page={page}
          data-tracking-list="hytte-variants"
          data-tracking-list-name="Varmeplagg til hytta"
        >
          {cards.length ? (
            <HytteProductCarousel
              heading={
                page > 1 ? `Produkter – side ${page}` : "Finn din Utekos"
              }
            >
              {cards.map(({ product, variant }, index) => (
                <li key={variant.id}>
                  <HytteProductCard
                    product={product}
                    variant={variant}
                    first={index === 0}
                  />
                </li>
              ))}
            </HytteProductCarousel>
          ) : (
            <>
              <h2 id="hytte-products">Finn din Utekos</h2>
              <p>
                Ingen produkter er tilgjengelige i denne kategorien akkurat nå.{" "}
                <Link href="/produkter" prefetch={false}>
                  Se alle produkter
                </Link>
                .
              </p>
            </>
          )}
          {(page > 1 || hasNextPage) && (
            <nav
              aria-label="Sider i produktoversikten"
              className={styles.pagination}
            >
              {page > 1 && (
                <>
                  <Link href={listingPath("hytte")} prefetch={false}>
                    Første side
                  </Link>
                  <Link href={listingPath("hytte", page - 1)} prefetch={false}>
                    Forrige side
                  </Link>
                </>
              )}
              <span aria-current="page">Side {page}</span>
              {hasNextPage && (
                <Link href={listingPath("hytte", page + 1)} prefetch={false}>
                  Neste side
                </Link>
              )}
            </nav>
          )}
        </section>
      </div>
      <SmartAlternativeSection />
      <div className={styles.container}>
        <article
          className={styles.editorial}
          aria-labelledby="hytte-faq-heading"
        >
          <section
            id="faq"
            className={styles.faq}
            aria-labelledby="hytte-faq-heading"
          >
            <h2 id="hytte-faq-heading">Ofte stilte spørsmål</h2>
            {hytteContent.faq.map((faq, index) => (
              <div key={faq.question}>
                <h3>{faq.question}</h3>
                <p>{faq.answer}</p>
                {index === 0 && (
                  <Link
                    href="/handlehjelp/vask-og-vedlikehold#techdown"
                    prefetch={false}
                  >
                    Se vaske- og vedlikeholdsguiden
                  </Link>
                )}
              </div>
            ))}
          </section>
        </article>
        <div className={styles.guides}>
          <CategoryRelatedGuides categoryKey="hytte" />
          <CategoryNavigation current="hytte" />
        </div>
      </div>
    </div>
  );
}
