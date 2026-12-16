import "server-only";

import Link from "next/link";
import { ArrowRight, Gift } from "lucide-react";
import { googleSansFlex } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { TechDownWallHero } from "./TechDownWallHero";
import { HeroStudio } from "./HeroStudio";
import styles from "./HeroSection.module.css";

function Snowflake() {
  return (
    <div className={styles.ornament} aria-hidden>
      <svg
        viewBox="-24 -24 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      >
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path
            key={angle}
            transform={`rotate(${angle})`}
            d="M0 0V-22 M-6 -15L0 -10L6 -15 M-4 -19L0 -16L4 -19"
          />
        ))}
      </svg>
    </div>
  );
}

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
        <Snowflake />
        <h1 id="hero-h1" className={styles.heading}>
          Kunsten å <span className="inline-block text-signature-copper">gi</span>
        </h1>
        <p className={styles.lead}>Gi kompromissløs komfort og overlegen allsidighet i julegave</p>
        <div className={styles.actions}>
          <Link href="/kampanje/julegaver" prefetch={false}>
            <Gift aria-hidden strokeWidth={1.4} />
            Se julegaver
          </Link>
          <Link href="/produkter/utekos-techdown" prefetch={false}>
            TechDown™
            <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
      <HeroStudio />
    </TechDownWallHero>
  );
}
