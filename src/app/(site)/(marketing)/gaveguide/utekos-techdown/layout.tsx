import { campaign } from './_data/campaign'
import styles from './_styles/landing.module.css'

export default function ChristmasLandingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div
      className={styles.landing}
      data-tracking-route={campaign.route}
    >
      {children}
    </div>
  )
}
