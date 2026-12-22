import Image from "next/image";
import Link from "next/link";
import styles from "./room.module.css";

export default function FittingRoomPage() {
  return (
    <main className={styles.intro} aria-labelledby="fittingroom-title">
      <div className={styles.introContent}>
        <Image
          className={styles.logo}
          src="/fittingroom/wordmark.svg"
          width={128}
          height={31}
          alt="Utekos"
          loading="eager"
        />
        <h1 id="fittingroom-title">
          Prøv TechDown™ <em>i din størrelse.</em>
        </h1>
        <p>Sammenlign størrelser på samme figur og se plagget i full lengde og som parkas.</p>
        <Link className={styles.enter} href="/fittingroom/visning" prefetch={false}>
          Gå inn i prøverommet <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}
