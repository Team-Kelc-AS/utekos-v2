'use client';
import { useEffect, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { CloseIcon } from '@/components/utekos-icons/CloseIcon';
import { Card, CardAction, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { closeTopLayer } from '@/lib/ui/topLayer';
import styles from './commerce.module.css';

export default function Dialog({
  title,
  children,
  footer,
  onClose,
  drawer = false,
  className = '',
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onClose: () => void;
  drawer?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [detent, setDetent] = useState<'medium' | 'large'>('large');
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ id: number; startY: number; startTime: number; deltaY: number } | null>(null);
  const closingRef = useRef(false);

  useEffect(() => {
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = ref.current!;
    const overflow = document.body.style.overflow;
    closingRef.current = false;
    dialog.style.setProperty('--drag-y', '0px');
    dialog.removeAttribute('data-closing');
    if (!dialog.open) {
      dialog.showModal();
      dialog.querySelector<HTMLElement>('[data-dialog-focus]')?.focus({ preventScroll: true });
    }
    document.body.style.overflow = 'hidden';
    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = overflow;
      if (trigger?.isConnected) trigger.focus();
    };
  }, []);

  function dismiss() {
    const dialog = ref.current;
    if (!dialog || !dialog.open) {
      onClose();
      return;
    }
    if (closingRef.current) return;
    closingRef.current = true;
    dialog.style.setProperty('--drag-y', '0px');
    void closeTopLayer(dialog).then(() => {
      closingRef.current = false;
      onClose();
    });
  }

  function onHandlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!drawer) return;
    if (event.target instanceof Element && event.target.closest('button:not([data-grabber]), a, input')) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      startY: event.clientY,
      startTime: performance.now(),
      deltaY: 0,
    };
    setDragging(true);
  }

  function onHandlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const dialog = ref.current;
    if (!drag || drag.id !== event.pointerId || !dialog) return;
    const rawDelta = event.clientY - drag.startY;
    drag.deltaY = rawDelta;
    const clamped = rawDelta < 0 ? rawDelta * 0.25 : rawDelta;
    dialog.style.setProperty('--drag-y', `${Math.round(clamped)}px`);
  }

  function onHandlePointerUp(event: PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const dialog = ref.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (dialog) dialog.style.setProperty('--drag-y', '0px');
    const elapsed = Math.max(performance.now() - drag.startTime, 1);
    const velocity = drag.deltaY / elapsed;
    if (drag.deltaY < -55 || velocity < -0.55) {
      setDetent('large');
      return;
    }
    if (drag.deltaY > 110 || velocity > 0.65) {
      if (detent === 'large' && drag.deltaY < 220 && velocity < 1.1) {
        setDetent('medium');
      } else {
        dismiss();
      }
    }
  }

  const closeButton = (
    <button type="button" className={styles.iconButton} onClick={dismiss} aria-label="Lukk">
      <CloseIcon />
    </button>
  );

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      data-detent={drawer ? detent : undefined}
      data-dragging={dragging ? 'true' : undefined}
      className={`${styles.dialog} ${drawer ? styles.drawer : ''} ${footer ? styles.cardDialog : ''} ${className}`}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return;
        const controls = [...event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex]')]
          .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled') && !element.closest('[inert]') && element.getClientRects().length > 0);
        const first = controls[0];
        const last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }}
      onCancel={(e) => { e.preventDefault(); dismiss(); }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
        }
      }}
    >
      {footer ? (
        <Card className={styles.dialogCard}>
          <CardHeader className={styles.cardDialogHeading}>
            <CardTitle><h2 id={titleId}>{title}</h2></CardTitle>
            <CardAction>{closeButton}</CardAction>
          </CardHeader>
          <CardContent>{children}</CardContent>
          <CardFooter className={styles.cardDialogFooter}>{footer}</CardFooter>
        </Card>
      ) : (
        <>
          <div
            className={`${styles.dialogHeading} ${drawer ? styles.drawerSheetHeading : ''}`}
            onPointerDown={onHandlePointerDown}
            onPointerMove={onHandlePointerMove}
            onPointerUp={onHandlePointerUp}
            onPointerCancel={onHandlePointerUp}
          >
            {drawer && (
              <button
                type="button"
                data-grabber=""
                className={styles.sheetGrabberButton}
                aria-label={detent === 'medium' ? 'Utvid handlekurv' : 'Komprimer handlekurv'}
                aria-expanded={detent === 'large'}
                onClick={() => setDetent((c) => (c === 'medium' ? 'large' : 'medium'))}
              >
                <span className={styles.sheetGrabber} aria-hidden />
              </button>
            )}
            <div className={styles.drawerTitleRow} data-dialog-focus="" tabIndex={-1}>
              <h2 id={titleId}>{title}</h2>
              <div className={styles.drawerHeaderControls}>
                {drawer && (
                  <button
                    type="button"
                    className={`${styles.iconButton} ${styles.detentToggle}`}
                    onClick={() => setDetent((c) => (c === 'medium' ? 'large' : 'medium'))}
                    aria-label={detent === 'medium' ? 'Utvid visning' : 'Reduser visning'}
                  >
                    {detent === 'medium' ? <ChevronUp size={18} aria-hidden /> : <ChevronDown size={18} aria-hidden />}
                  </button>
                )}
                {closeButton}
              </div>
            </div>
          </div>
          {children}
        </>
      )}
    </dialog>
  );
}
