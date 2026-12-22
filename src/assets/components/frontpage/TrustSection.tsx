import Image from 'next/image'
import { googleSansFlex } from '@/lib/fonts'
import terraceImage from '@public/images/frontpage/trust/to-kvinner-i-utekos-techdown-pa-terrassen.webp'
import { TrustPanel } from './TrustPanel'
import styles from './TrustSection.module.css'

export function TrustSection() {
  return (
    <section
      aria-labelledby='trust-section-heading'
      className={`${googleSansFlex.variable} ${styles.section}`}
    >
      <header className={styles.header}>
        <h2 id='trust-section-heading'>En opplevelse bygget på tillit</h2>
        <p>Trygg handel. Lange kvelder ute.</p>
      </header>
      <div className={styles.scene}>
        <Image
          src={terraceImage}
          alt='To kvinner i Utekos TechDown deler vin og småretter på en terrasse.'
          sizes='(max-width: 767px) 150vw, 1216px'
          className={styles.photo}
        />
      </div>
      <TrustPanel />
    </section>
  )
}
