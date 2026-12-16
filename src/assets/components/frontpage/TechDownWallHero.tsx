import "server-only";

import Image from "next/image";
import type { ComponentPropsWithoutRef } from "react";
import techDown from "@public/images/gaveguide/techdown-pa-henger.webp";
import { cn } from "@/lib/utils";
import styles from "./TechDownWallHero.module.css";

type TechDownWallHeroProps = ComponentPropsWithoutRef<"section"> & { stacked?: boolean };

export function TechDownWallHero({ children, className, stacked, ...props }: TechDownWallHeroProps) {
  return (
    <section {...props} className={cn(styles.hero, stacked ? styles.stacked : styles.split, className)} data-journey-section="hero">
      <div className={styles.wall}>
        {stacked && <div className={styles.light} aria-hidden />}
        <div className={styles.hanging}>
          <Image
            src={techDown}
            alt="Utekos TechDown™ på en trehenger"
            loading="eager"
            fetchPriority="high"
            unoptimized
            className={styles.image}
          />
        </div>
      </div>
      {children}
    </section>
  );
}
