'use client';
import { useEffect, useId, useState } from 'react';
import type { Route } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PlusIcon } from '@/components/utekos-icons/PlusIcon';
import { changeCart, closeCart } from '@/lib/cart/client';
import { cartDisplayImage } from '@/lib/cart/display-image';
import type { Cart } from '@/lib/cart/types';
import { selectCartSuggestions, type CartSuggestion } from '@/lib/cart/suggestions';
import { formatMoney } from '@/lib/products/money';
import styles from './commerce.module.css';

function Suggestion({ product, pending }: { product: CartSuggestion; pending: boolean }) {
  const selectId = useId();
  const [chosenId, setChosenId] = useState(product.variants[0].id);
  const variant = product.variants.find(item => item.id === chosenId) ?? product.variants[0];
  const image = cartDisplayImage(variant.id, variant.image);
  const href = `/produkter/${product.handle}?variant=${encodeURIComponent(variant.id)}` as Route;
  return <li className={styles.suggestion}>
    <Link href={href} onClick={closeCart} className={styles.suggestionMedia} tabIndex={-1} aria-hidden="true">
      {image && <Image src={image.url} alt="" width={image.width} height={image.height} sizes="64px" className={styles.suggestionImage} />}
    </Link>
    <div className={styles.suggestionBody}>
      <Link onClick={closeCart} href={href} className={styles.suggestionTitle}>{product.title}</Link>
      <p className={styles.suggestionPrice}>{formatMoney(variant.price)}</p>
    </div>
    <div className={styles.suggestionOptions}>
      {product.variants.length > 1 ? <>
        <label htmlFor={selectId} className="sr-only">Velg variant av {product.title}</label>
        <select id={selectId} value={variant.id} disabled={pending} onChange={event => setChosenId(event.target.value)}>
          {product.variants.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
      </> : <p className={styles.suggestionVariant}>{variant.title}</p>}
    </div>
    <button type="button" className={styles.suggestionAdd} disabled={pending} aria-label={`Legg til ${product.title}`} onClick={() => { void changeCart({ action: 'add', handle: product.handle, variantId: variant.id, quantity: 1 }); }}>
      <PlusIcon tone="light" size={14} />
      <span aria-hidden="true">Legg til</span>
    </button>
  </li>;
}

export default function SmartCartSuggestions({ cart, pending }: { cart: Cart; pending: boolean }) {
  const [products, setProducts] = useState<CartSuggestion[]>([]);
  const headingId = useId();
  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/cart/suggestions', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Suggestions unavailable');
      const result = await response.json();
      if (!controller.signal.aborted) setProducts(result.products);
    }).catch(() => {}); // Optional suggestions must never block checkout or shipping information.
    return () => controller.abort();
  }, []);
  // The free-shipping status lives in CartShippingProgress; this section is only suggestions.
  const suggestions = selectCartSuggestions(cart, products);
  if (!suggestions.length) return null;
  return <section className={styles.smartCart} aria-labelledby={headingId}>
    <h3 id={headingId}>{suggestions.some(product => product.accessory) ? 'Fullfør din Utekos' : 'Andre livsnytere har også sett på'}</h3>
    <ul className={styles.suggestions}>{suggestions.map(product => <Suggestion key={product.id} product={product} pending={pending} />)}</ul>
  </section>;
}
