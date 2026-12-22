import styles from "../room.module.css";

export default function FittingRoomViewerPage() {
  return (
    <main className={styles.room}>
      <iframe
        src="/fittingroom/studio/index.html"
        title="Fittingroom – prøv TechDown i 3D"
      />
    </main>
  );
}
