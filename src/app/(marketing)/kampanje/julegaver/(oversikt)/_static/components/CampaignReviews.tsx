import 'server-only'

import Image from 'next/image'
import Link from 'next/link'

import { campaign } from '../../_data/campaign'
import { campaignGiftReviews } from '../../_data/giftReviews'
import foundation from '../../_styles/landing.module.css'
import styles from '../../_styles/techdown.module.css'

export default function CampaignReviews() {
  return (
    <section
      id="kundeomtaler"
      aria-labelledby="campaign-reviews-heading"
      className={`${foundation.section} ${foundation.lightSurface}`}
      data-journey-section="reviews"
    >
      <div className={foundation.container}>
        <header className={styles.reviewIntro}>
          <p className={styles.eyebrow}>Kundeomtaler om TechDown™</p>
          <h2 id="campaign-reviews-heading" className={foundation.heading}>
            Gaver som falt i smak
          </h2>
        </header>

        <ul className={styles.reviewGrid} role="list">
          {campaignGiftReviews.map(review => (
            <li key={review.author}>
              <Image
                src={review.image}
                alt={`${review.author}, ${review.rating} av 5 stjerner, bekreftet kjøp. ${review.body}`}
                sizes="(min-width: 1376px) 26rem, (min-width: 1024px) 30vw, calc(100vw - 2rem)"
                className={styles.reviewCardImage}
              />
            </li>
          ))}
        </ul>

        <footer className={styles.reviewFooter}>
          <Link
            href={`${campaign.techDown.path}#produktomtaler`}
            prefetch={false}
            className={styles.reviewAllLink}
          >
            Les alle kundeomtalene
          </Link>
        </footer>
      </div>
    </section>
  )
}
