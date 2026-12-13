import 'server-only'

import Link from 'next/link'
import GiftCardGallery from '../_interactive/GiftCardGallery'
import { campaign } from '../_data/campaign'
import foundation from '../_styles/landing.module.css'

export default function GiftCardPresentation() {
  return (
    <section
      id="gavekort"
      aria-labelledby="gift-card-heading"
      className={`${foundation.section} ${foundation.giftCard}`}
    >
      <div className={`${foundation.container} grid items-center gap-8 lg:grid-cols-2`}>
        <GiftCardGallery />
        <div className={`${foundation.copy} grid gap-4`}>
          <p className={foundation.muted}>
            {campaign.giftCard.name}
          </p>

          <h2
            id="gift-card-heading"
            className={foundation.heading}
          >
            Gi friheten til å velge.
          </h2>

          <p className={foundation.lead}>
            En gave med omtanke – og friheten
            til å velge det som passer best.
          </p>

          <p>
            Med et gavekort fra Utekos gir du
            noen du er glad i muligheten til
            å finne sin egen favoritt.
          </p>

          <Link href={campaign.giftCard.path} className={`${foundation.primaryAction} justify-self-start`}>
            Kjøp gavekort
          </Link>
        </div>
      </div>
    </section>
  )
}
