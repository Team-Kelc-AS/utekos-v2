'use client';

import { useRef, useState, type ReactNode } from 'react';
import styles from './camping.module.css';

export function CampingScene({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }

  return <div className={styles.scene} onKeyDown={event => {
    if (open && event.key === 'Escape') close();
  }}>
    {children}
    {open && <iframe
      title="Camping ved Aurlandsfjorden i 3D"
      src="/fittingroom/camp.html"
      onLoad={event => {
        const frame = event.currentTarget;
        frame.contentWindow?.addEventListener('keydown', key => {
          if (key.key === 'Escape') close();
        });
        frame.focus({ preventScroll: true });
      }}
    />}
    <button type="button" ref={toggle} aria-expanded={open} onClick={open ? close : () => setOpen(true)}>
      {open ? 'Lukk 3D' : 'Åpne i 3D'}
      {open ? <span aria-hidden="true">×</span> : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
        <path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10" />
      </svg>}
    </button>
  </div>;
}
