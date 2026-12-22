"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./card-queue.module.css";

export type CardDecision = "approve" | "reject";

type CardQueueProps<Item> = {
  items: readonly Item[];
  renderCard: (item: Item, isFront: boolean) => ReactNode;
  renderComplete: (restart: () => void) => ReactNode;
  /** Return false to keep the current card in place. */
  onDecision?: (item: Item, decision: CardDecision) => boolean | void;
  approveLabel?: ReactNode;
  rejectLabel?: ReactNode;
};

export function CardQueue<Item extends { id: string }>({
  items,
  renderCard,
  renderComplete,
  onDecision,
  approveLabel = "Godkjenn",
  rejectLabel = "Avvis",
}: CardQueueProps<Item>) {
  const [position, setPosition] = useState(0);
  const [decision, setDecision] = useState<CardDecision | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLElement>(null);
  const previousPosition = useRef(0);
  const visible = items.slice(position, position + 3);

  useEffect(() => {
    if (previousPosition.current === position) return;
    previousPosition.current = position;
    (front.current ?? container.current)?.focus({ preventScroll: true });
  }, [position]);

  function decide(item: Item, choice: CardDecision) {
    if (decision || onDecision?.(item, choice) === false) return;
    setDecision(choice);
  }

  function finishDecision() {
    setPosition((current) => current + 1);
    setDecision(null);
  }

  function restart() {
    setPosition(0);
  }

  return (
    <div ref={container} tabIndex={-1} className={styles.queue}>
      {visible.length > 0 ? (
        <div className={styles.stack} data-moving={Boolean(decision)}>
          {visible.map((item, depth) => {
            const isFront = depth === 0;
            const leaving = isFront ? decision : null;
            return (
              <article
                key={item.id}
                ref={isFront ? front : undefined}
                tabIndex={-1}
                className={styles.card}
                data-depth={depth}
                data-decision={leaving ?? undefined}
                aria-hidden={!isFront || undefined}
                inert={!isFront || Boolean(leaving) || undefined}
                onAnimationEnd={leaving ? (event) => {
                  if (event.target === event.currentTarget && !event.nativeEvent.pseudoElement) finishDecision();
                } : undefined}
              >
                {renderCard(item, isFront)}
                <div className={styles.actions}>
                  <button className={styles.reject} type="button" onClick={() => decide(item, "reject")}>{rejectLabel}</button>
                  <button className={styles.approve} type="button" onClick={() => decide(item, "approve")}>{approveLabel}</button>
                </div>
              </article>
            );
          })}
        </div>
      ) : renderComplete(restart)}
    </div>
  );
}
