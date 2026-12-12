import 'server-only'

import Image from 'next/image'
import Link from 'next/link'

import { campaignGiftReviews } from './giftReviews'

export default function CampaignReviews() {
  return (
    <section
      id="kundeomtaler"
      aria-labelledby="campaign-reviews-heading"
      className="container mx-auto mt-20 scroll-mt-24 px-4"
      data-journey-section="reviews"
    >
      <header className="mb-6 text-center">
        <h2 id="campaign-reviews-heading" className="font-google-sans text-3xl font-extrabold">
          Gaver som falt i smak
        </h2>
      </header>

      <ul className="grid list-none gap-4 lg:grid-cols-3" role="list">
        {campaignGiftReviews.map(review => (
          <li key={review.author}>
            <Image
              src={review.image}
              alt={`${review.author}, ${review.rating} av 5 stjerner, bekreftet kjøp. ${review.body}`}
              sizes="(min-width: 1376px) 26rem, (min-width: 1024px) 30vw, calc(100vw - 2rem)"
              className="block h-auto w-full rounded-xl"
            />
          </li>
        ))}
      </ul>

      <footer className="mt-6 text-center">
        <Link
          href="/produkter/utekos-techdown#produktomtaler"
          prefetch={false}
          className="font-semibold underline underline-offset-4"
        >
          Les alle kundeomtalene
        </Link>
      </footer>
    </section>
  )
}
