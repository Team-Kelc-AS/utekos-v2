"use client";

import { KlarnaProductExpressCheckout } from "@/components/klarna/KlarnaProductExpressCheckout";
import styles from "@/components/commerce/commerce.module.css";

/** VariantOptions listens for this and takes the customer to the sizes. */
export const CHOOSE_SIZE_EVENT = "utekos:choose-size";
const chooseSize = () => { window.dispatchEvent(new Event(CHOOSE_SIZE_EVENT)); };

export function ChooseSizeButton() {
  return (
    <button type="button" className={styles.primary} onClick={chooseSize}>
      Velg størrelse
    </button>
  );
}

export function KlarnaChooseSize() {
  return <KlarnaProductExpressCheckout scope="select-size" shape="pill" onSelectSize={chooseSize} />;
}
