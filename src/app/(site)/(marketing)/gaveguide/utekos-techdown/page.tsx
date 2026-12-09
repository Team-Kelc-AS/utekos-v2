import Hero from './_static/components/StaticHero'
import TechDownPresentation from './_static/TechDownPresentation'
import GiftCardPresentation from './_static/GiftCardPresentation'

export const ensureStatic = 'navigation'

export default function ChristmasLandingPage() {
  return (
    <>
      <Hero />
      <TechDownPresentation />
      <GiftCardPresentation />
    </>
  )
}
