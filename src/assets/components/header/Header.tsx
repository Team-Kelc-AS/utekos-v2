import "server-only";

import { CaretDownIcon } from "@/components/utekos-icons/CaretDownIcon";
import { CartHost } from "@/components/commerce/CartHost";
import { CloseIcon } from "@/components/utekos-icons/CloseIcon";
import { GroupIcon } from "@/components/utekos-icons/GroupIcon";
import { GuideIcon } from "@/components/utekos-icons/GuideIcon";
import { HeaderMenu } from "./HeaderMenu";
import { HeadsetIcon } from "@/components/utekos-icons/HeadsetIcon";
import Image from "next/image";
import { LineHorizontal3Icon } from "@/components/utekos-icons/LineHorizontal3Icon";
import Link from "next/link";
import { ProductCategories } from "./ProductCategories";
import { googleSansFlex } from "@/lib/fonts";
import { headerNavigation } from "./navigation";
import { KlarnaMenuPreferences } from "@/components/klarna/KlarnaPreferencesAccess";
import styles from "./Header.module.css";

const linkIcons = [GuideIcon, GroupIcon, HeadsetIcon] as const;

export default function Header() {
  const secondaryLinks = headerNavigation.links.map(
    ({ href, label }, index) => {
      const Icon = linkIcons[index];
      return (
        <li key={href}>
          <Link href={href} className={styles.link}>
            <Icon size={20} />
            {label}
          </Link>
        </li>
      );
    },
  );
  const closeIcon = (
    <CloseIcon size={20} tone="orange" className={styles.primaryIcon} />
  );

  return (
    <header className={`${googleSansFlex.variable} ${styles.header}`}>
      <div className={styles.scrollEdge} aria-hidden="true" />
      <div className={styles.container}>
        <Link
          href="/"
          aria-label="Utekos – til forsiden"
          className={styles.logo}
        >
          <svg
            className={styles.wordmarkSvg}
            viewBox="0 0 1280 311.16"
            width="92"
            height="22"
            fill="none"
            aria-hidden="true"
          >
            <path
              fill="currentColor"
              d="M279.41,0,248.69,174.27c-15.87,90-74.79,136-145.19,136-67.2,0-116.58-44.33-100.41-136L33.82,0H86.21L55.49,174.27c-9.66,54.75,14,83.87,57.61,83.87s74-31.72,83.19-83.87L227,0Z"
            />
            <path
              fill="currentColor"
              d="M392.82,252.06c-8.52,3.91-18.54,6.52-26.79,6.52-16.52,0-26-10-22.45-30.42l16.32-92.57h59.54l8-45.63h-59.1l10.73-60.84-54,5.65L315.36,90l-48,45.63h40L291,228.16c-9.42,53.45,16.32,80,63.13,78.22,16.16-.43,29.22-3,45.5-9.13Z"
            />
            <path
              fill="currentColor"
              d="M475.43,215.55c-1.19,26.51,18.47,45.63,55.84,45.63,19.56,0,46.5-7.38,60.89-20l28,33.47c-26.73,23.46-65.66,34.76-98.26,34.76-73.87,0-109.72-45.63-97.62-114.29C435.77,129.94,488.37,83,557.91,83c71.7,0,108.65,44.33,84.84,132.55Zm124.21-43.89c1.43-27.81-17.85-41.72-48.27-41.72-28.68,0-54.6,13.91-67.33,41.72Z"
            />
            <path
              fill="currentColor"
              d="M1077.53,196.87c-10.89,61.71-61.85,111.68-131.38,111.68s-102.44-50-91.56-111.68c10.8-61.28,62.28-111.69,130.51-111.69S1088.33,135.59,1077.53,196.87Zm-169.92,0c-5.75,32.59,8.44,63,47.12,63s63.6-30.42,69.34-63c5.67-32.16-11.41-63.45-47-63.45C938.78,133.42,913.28,164.71,907.61,196.87Z"
            />
            <path
              fill="currentColor"
              d="M1244.32,146.45c-12.68-14.34-29.23-19.12-49.65-19.12-25.21,0-40.49,7.83-42.87,21.3-2.45,13.9,8.77,21.73,35.84,23.46,40,2.61,89.63,11.74,79.59,68.67-6.66,37.81-43.26,70.4-104.54,70.4-33.9,0-66.8-5.65-92.34-38.24l32.74-37.81c12.22,16.95,44.77,29.55,68.59,30,19.92.43,40.44-10,43.2-25.64,2.61-14.78-8.49-20.86-38.6-22.6-39.88-3.05-85.52-17.82-76.93-66.49,8.73-49.55,63.08-66.93,102.19-66.93,33.46,0,57.52,6.52,78.46,28.25Z"
            />
            <polygon
              fill="currentColor"
              points="783.37 206.19 876.35 92.57 810.35 92.57 721.08 204.15 757.08 0 704.06 0 650.5 303.77 703.52 303.77 749.05 248.13 787.39 303.77 851.28 303.77 851.97 299.86 783.37 206.19"
            />
          </svg>
          <svg
            className={styles.iconSvg}
            viewBox="0 0 1280 1109.33"
            width="44"
            height="38"
            aria-hidden="true"
          >
            <path fill="currentColor" d="M543.59,52.26c16.72,0,33.43,9.61,39.67,28.82l87.22,268.43a42.12,42.12,0,0,0,39.57,28.82l409.66,1-331,240.49a41.71,41.71,0,0,0-15.19,46.54l125.89,390.7H243.88a41.71,41.71,0,0,1-39.67-54.6L313.27,666.83a41.73,41.73,0,0,0-15.07-46.58L69.4,453.17c-32.59-23.8-15.75-75.4,24.6-75.4H376.49a41.71,41.71,0,0,0,39.64-28.72L504,81c6.27-19.15,22.95-28.72,39.63-28.72m-.78,514.08-.13-.38-.07.24.2.14M543.59,0c-41.36,0-76.41,25.4-89.29,64.71l-85.45,260.8H94A94,94,0,0,0,38.58,495.37L261.21,658,154.51,986.32a94,94,0,0,0,89.37,123H971.14l-22-68.29L825.6,657.61l324.82-236L1280,327.47l-160.16-.39-402-1L633,64.93A93.73,93.73,0,0,0,543.59,0Z" />
          </svg>
        </Link>
        <nav className={styles.desktopNavigation} aria-label="Hovedmeny">
          <ul className={styles.links}>
            <li className={styles.productRow}>
              <Link
                href={headerNavigation.products.href}
                className={styles.link}
              >
                {headerNavigation.products.label}
              </Link>
              <ProductCategories
                items={headerNavigation.categories}
                icon={
                  <CaretDownIcon
                    size={20}
                    tone="orange"
                    className={styles.primaryIcon}
                  />
                }
              />
            </li>
            {secondaryLinks}
          </ul>
        </nav>
        <div className={styles.actions}>
          <CartHost />
          <HeaderMenu
            trigger={
              <>
                <LineHorizontal3Icon
                  size={20}
                  tone="orange"
                  className={`${styles.primaryIcon} ${styles.actionIcon}`}
                />
                <span className={styles.menuLabel}>Meny</span>
              </>
            }
            logo={
              <Link href="/" aria-label="Utekos – til forsiden">
                <Image src="/IconWhite.svg" alt="" width={1280} height={1109} />
              </Link>
            }
            closeIcon={closeIcon}
            categories={
              <ul className={styles.menuCategoryLinks}>
                <li>
                  <Link href={headerNavigation.products.href} className={styles.link}>
                    Alle produkter
                  </Link>
                </li>
                {headerNavigation.categories.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href} className={styles.link}>{label}</Link>
                  </li>
                ))}
              </ul>
            }
          >
            {secondaryLinks}
            {process.env.KLARNA_IDENTITY_ENABLED === 'true' && (
              <li>
                <KlarnaMenuPreferences />
              </li>
            )}
          </HeaderMenu>
        </div>
      </div>
    </header>
  );
}
