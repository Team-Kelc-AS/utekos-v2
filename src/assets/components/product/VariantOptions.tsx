import { Fragment, type ReactNode } from "react";
import { recordVariantIntent } from "@/lib/tracking/variant-selection";
import { selectVariant, useProductSelection } from "./ProductSelection";
import styles from "./product.module.css";

export function VariantOptions({ sizeGuide }: { sizeGuide: ReactNode }) {
  const { model, variant } = useProductSelection();
  return (
    <div className={styles.options}>
      {variant.options.map(({ name, param, values }) => (
        <Fragment key={name}>
          <fieldset
            id={model.handle === "utekos-techdown" && param === "storrelse" ? "velg-storrelse" : undefined}
            className="scroll-mt-28"
          >
            <legend>{name}</legend>
            <div className={styles.optionValues}>
              {values.map(({ href, selected, available, value }) => href && (
                <a
                  key={value}
                  href={href + model.querySuffix}
                  data-variant
                  data-variant-option={param}
                  aria-current={selected ? "true" : undefined}
                  data-available={available}
                  className={`${styles.option} rounded-lg`}
                  onClick={(event) => {
                    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
                      event.ctrlKey || event.shiftKey || event.altKey) return;
                    if (!selected) {
                      const destination = href + model.querySuffix;
                      recordVariantIntent(destination, variant.id, param ?? undefined);
                      selectVariant(destination);
                    }
                    event.preventDefault();
                  }}
                >
                  {value}
                  {!available && <span className="sr-only"> – utsolgt</span>}
                </a>
              ))}
            </div>
          </fieldset>
          {param === "storrelse" && sizeGuide}
        </Fragment>
      ))}
      <div className={styles.selectionStatus} role="status">
        <span className="sr-only">{variant.summary}</span>
      </div>
    </div>
  );
}
