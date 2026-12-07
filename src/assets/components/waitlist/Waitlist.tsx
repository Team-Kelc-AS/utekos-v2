'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import type { WaitlistProduct } from '@/lib/waitlist/products';
import styles from '@/components/commerce/commerce.module.css';
const WaitlistDialog = dynamic(() => import('./WaitlistDialog'), { ssr: false });

export function Waitlist({ product }: { product: WaitlistProduct }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={styles.primary} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Varsle meg
      </button>
      {open && <WaitlistDialog product={product} onClose={() => setOpen(false)} />}
    </>
  );
}
