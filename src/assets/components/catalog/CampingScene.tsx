'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import styles from './camping.module.css';

export function CampingScene({ children }: { children: ReactNode }) {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = scene.current;
    if (!container) return;
    const visibility = new IntersectionObserver(([entry]) => {
      container.toggleAttribute('data-in-view', entry.intersectionRatio >= 0.5);
    }, { threshold: 0.5 });
    visibility.observe(container);
    return () => visibility.disconnect();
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
