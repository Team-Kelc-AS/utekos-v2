'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './camping.module.css';

export function CampingScene({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const header = document.querySelector('body > header');
    const container = scene.current;
    if (!header || !container) return;
    const observer = new ResizeObserver(() => {
      container.style.setProperty('--header-height', header.getBoundingClientRect().height + 'px');
    });
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return <div ref={scene} className={styles.scene}>
    {children}
    <iframe
      title="Camping ved Aurlandsfjorden i 3D"
      src="/fittingroom/camp.html"
      loading="eager"
    />
    <a className={styles.productsLink} href="#camping-products">Se produkter <span aria-hidden="true">↓</span></a>
  </div>;
}
