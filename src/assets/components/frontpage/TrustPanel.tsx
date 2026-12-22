'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Tabs } from '@base-ui/react/tabs'
import { trustAnswers } from './data/trustAnswers'
import styles from './TrustSection.module.css'

export function TrustPanel() {
  return (
    <Tabs.Root defaultValue={trustAnswers[0].id} className={styles.dock}>
      <Tabs.List activateOnFocus aria-label='Trygg handel hos Utekos' className={styles.tabs}>
        {trustAnswers.map(({ id, label }) => (
          <Tabs.Tab key={id} value={id} className={styles.tab}>
            <Image src={`/images/frontpage/trust/${id}.webp`} alt='' width={256} height={256} sizes='72px' className={styles.icon} />
            <span className={styles.label}>{label}</span>
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {/* All four panels share one grid cell, so the height never jumps. */}
      <div className={styles.panel}>
        {trustAnswers.map(({ id, title, text, link }) => (
          <Tabs.Panel key={id} value={id} keepMounted className={styles.answer}>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
            <Link href={link.href} prefetch={false} className={styles.action}>{link.label}</Link>
          </Tabs.Panel>
        ))}
      </div>
    </Tabs.Root>
  )
}
