import styles from "./SizePopularityBadge.module.css";

/**
 * Floats over the top edge of a size button. Render it as a sibling of the button inside a
 * `position: relative` wrapper, and point the button's `aria-describedby` at `id`.
 */
export function SizePopularityBadge({ id }: { id: string }) {
  return <span id={id} className={styles.badge}>Mest kjøpt</span>;
}
