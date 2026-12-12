import { ChristmasCampaignJsonLd } from './ChristmasCampaignJsonLd'
import { campaign } from './_data/campaign'
import styles from './_styles/landing.module.css'

export default function ChristmasLandingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <ChristmasCampaignJsonLd />

      <main
        id="main-content"
        className={styles.landing}
        data-tracking-route={campaign.route}
      >
        {children}
      </main>
    </>
  )
}
