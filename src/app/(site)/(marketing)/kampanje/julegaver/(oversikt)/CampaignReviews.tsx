import 'server-only'

import Image from 'next/image'
import Link from 'next/link'

import { campaignGiftReviews } from './giftReviews'
import styles from './techdown-purchase.module.css'

export default function CampaignReviews() {
  return (
    <section
      id="kundeomtaler"
      aria-labelledby="campaign-reviews-heading"
      className={styles.section}
      data-journey-section="reviews"
    >
      <div className={styles.reviewInner}>
        <header className={styles.reviewIntro}>
          <h2 id="campaign-reviews-heading">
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
            href="/produkter/utekos-techdown#produktomtaler"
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
