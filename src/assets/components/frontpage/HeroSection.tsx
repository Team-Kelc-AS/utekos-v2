import "server-only";

import Link from "next/link";
import { googleSansFlex } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { TechDownWallHero } from "./TechDownWallHero";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  return (
    <TechDownWallHero
      stacked
      aria-labelledby="hero-h1"
      data-tracking-route="/"
      data-tracking-promotion="home-hero"
      data-tracking-creative="Skreddersy varmen"
      data-tracking-slot="hero"
      className={cn(googleSansFlex.variable, styles.hero)}
    >
      <div className={styles.content}>
        <h1 id="hero-h1" className={styles.heading}>
          KUNSTEN Å <span className="inline-block text-signature-copper">GI</span>
        </h1>
        <p className={styles.lead}>
          Gi kompromissløs komfort og overlegen allsidighet i julegave
        </p>
        <div className={styles.actions}>
          <Link href="/kampanje/julegaver" prefetch={false}>Se julegaver</Link>
          <Link href="/produkter/utekos-techdown" prefetch={false}>TechDown™</Link>
        </div>
      </div>
    </TechDownWallHero>
  );
}
