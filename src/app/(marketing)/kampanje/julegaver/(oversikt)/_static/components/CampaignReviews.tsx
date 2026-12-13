import 'server-only'

import Image from 'next/image'
import Link from 'next/link'

import { campaign } from '../../_data/campaign'
import { campaignGiftReviews } from '../../_data/giftReviews'
import ReviewCarousel from '../../_interactive/ReviewCarousel'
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

        <ReviewCarousel
          cards={campaignGiftReviews.map(review => ({
            author: review.author,
            image: (
              <Image
                src={review.image}
                alt={`${review.author}, ${review.rating} av 5 stjerner, bekreftet kjøp. ${review.body}`}
                sizes="(min-width: 1376px) 26rem, (min-width: 1024px) 32vw, 67vw"
                draggable={false}
              />
            ),
          }))}
        >
          <Link
            href={`${campaign.techDown.path}#produktomtaler`}
            prefetch={false}
            className={styles.reviewAllLink}
          >
            Les alle kundeomtalene
          </Link>
        </ReviewCarousel>
      </div>
    </section>
  )
}
