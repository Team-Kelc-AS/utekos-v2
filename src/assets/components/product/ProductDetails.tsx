import "server-only";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/Accordion";

import { ProductDetailLabel } from "./ProductDetailLabel";
import { ProductReviewList, StoreReviewList } from "./ProductReviews";
import { Separator } from "@/components/ui/separator";
import { UtekosFAQ } from "./UtekosFAQ";
import { ProductMaterialGuide } from "@/components/knowledge/RelatedContent";
import { Suspense } from "react";
import { getProductPageContent } from "@/lib/products/content";
import { slugifyVariantOption } from "@/lib/products/slugifyVariantOption";
import styles from "./product.module.css";

export function ProductDetails({
  handle,
  productId,
}: {
  handle: string;
  productId: string;
}) {
  const content = getProductPageContent(handle);
  return (
    <div className={styles.details}>
      {handle === "comfyrobe" && (
        <Separator className={styles.detailsSeparator} />
      )}
      {!!content?.accordion?.length && (
        <section
          className={styles.accordion}
          aria-label="Detaljer om produktet"
        >
          <Accordion>
            {content?.accordion?.map((section) => (
              <AccordionItem
                key={section.id}
                id={section.id}
                value={section.id}
              >
                <AccordionTrigger headingLevel={2}>
                  <ProductDetailLabel section={section.id}>
                    {section.title}
                  </ProductDetailLabel>
                </AccordionTrigger>
                <AccordionContent keepMounted className={styles.detailBody}>
                  <Accordion>
                  {section.groups.map((group, i) => {
                    const body = <>
                      {group.paragraphs?.map((p) => (
                        <p key={p}>{p}</p>
                      ))}
                      {group.rows && (
                        <dl>
                          {group.rows.map((r) => (
                            <div key={r.label}>
                              <dt>{r.label}</dt>
                              <dd>{r.value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                      {group.items && (
                        <ul>
                          {group.items.map((item) => (
                            <li key={item}>{item}</li>
                          ))}
                        </ul>
                      )}
                      {group.note && (
                        <aside>
                          <strong>{group.note.title}</strong>
                          <p>{group.note.text}</p>
                        </aside>
                      )}
                    </>;
                    return group.title ? (
                      <AccordionItem
                        key={i}
                        id={`${section.id}-${slugifyVariantOption(group.title)}`}
                        value={`${section.id}-${i}`}
                      >
                        <AccordionTrigger headingLevel={3} typography="inherit">{group.title}</AccordionTrigger>
                        <AccordionContent keepMounted>{body}</AccordionContent>
                      </AccordionItem>
                    ) : <div key={i}>{body}</div>;
                  })}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
      {/* The reviews sit outside the purchase section that names the route, so
          they name it here. Without it their section view is never recorded. */}
      <div
        className={styles.reviewColumn}
        data-tracking-route={`/produkter/${handle}`}
      >
        <Suspense fallback={null}>
          {handle === "comfyrobe" ? <StoreReviewList /> : <ProductReviewList productId={productId} />}
        </Suspense>
      </div>
      {handle === "utekos-techdown" && (
        <div className={styles.faqColumn}>
          <UtekosFAQ />
          <div className={styles.faqGuide}>
            <ProductMaterialGuide handle={handle} />
          </div>
        </div>
      )}
    </div>
  );
}
