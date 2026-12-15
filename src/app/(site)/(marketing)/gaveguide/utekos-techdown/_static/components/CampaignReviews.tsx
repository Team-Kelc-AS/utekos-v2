import 'server-only'

import Link from 'next/link'

import { getJudgeMePreview } from '@/lib/products/judgeme'

import { campaign } from '../../_data/campaign'
import styles from '../../_styles/techdown.module.css'

export default function CampaignReviews() {
  const product = campaign.techDown
  const data = getJudgeMePreview(product.productId)

  if (!data || data.count === 0) return null

  const average = data.average.toLocaleString('nb-NO', {
    maximumFractionDigits: 2,
  })

  const countLabel = data.count === 1
    ? 'kundeomtale'
    : 'kundeomtaler'

  return (
    <div
      className={styles.reviews}
      data-journey-section="reviews"
    >
      <Link
        href={`${product.path}#produktomtaler`}
        prefetch={false}
        className={styles.reviewSummary}
      >
        <span
          className={styles.stars}
          aria-hidden="true"
        >
          <span>★★★★★</span>

          <span
            className={styles.starsFilled}
            style={{
              width: `${data.average / 5 * 100}%`,
            }}
          >
            ★★★★★
          </span>
        </span>

        <span>
          <strong>{average} av 5</strong>
          {' · '}
          {data.count} {countLabel}
        </span>
      </Link>

      {/* eslint-disable-next-line @next/next/no-img-element -- Local SVG needs no image optimization. */}
      <img
        src="/logo-judgme.svg"
        alt="Judge.me"
        width={1187}
        height={224}
        loading="lazy"
        className={styles.reviewLogo}
      />
    </div>
  )
}
