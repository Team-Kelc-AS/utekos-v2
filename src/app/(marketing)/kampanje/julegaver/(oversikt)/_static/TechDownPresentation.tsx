import 'server-only'

import { Box, ChevronDown, PackageCheck, Timer, Truck } from 'lucide-react'
import { cacheLife, cacheTag } from 'next/cache'
import Image, { getImageProps } from 'next/image'
import Link from 'next/link'
import { Fragment } from 'react'

import { KlarnaLogo } from '@/components/payments/KlarnaLogo'
import { VippsLogo } from '@/components/payments/VippsLogo'
import { OsCaravanSizeGuideDialog } from '@/components/size-guide/os-caravan/OsCaravanSizeGuideDialog'
import { TECHDOWN_PRODUCT_GALLERY_IMAGES } from '@/lib/products/gallery/techdown/productGalleryImages'
import { getProductSizeGuideDialogContent } from '@/lib/products/getProductSizeGuideContent'
import { getJudgeMePreview } from '@/lib/products/judgeme'
import { formatMoney } from '@/lib/products/money'

import { campaign } from '../_data/campaign'
import { getCampaignCommerce } from '../_data/commerce'
import TechDownPurchase from '../_interactive/TechDownPurchase'

import foundation from '../_styles/landing.module.css'
import styles from '../_styles/techdown.module.css'

async function getCampaignRating(productId: string) {
  'use cache'

  cacheLife({ stale: 300, revalidate: 300, expire: 3600 })
  cacheTag(`judgeme:product:${productId}`)
  return getJudgeMePreview(productId)
}

function TechDownGallery() {
  const images = TECHDOWN_PRODUCT_GALLERY_IMAGES
  const cover = images.find(image => image.id === 'utekos-techdown-desktop-4') ?? images[0]

  return (
    <div className={styles.media} role="group" aria-label="Produktbilder av TechDown">
      {images.map(({ url, altText, width, height }, index) => {
        const { props } = getImageProps({
          src: url, width, height, alt: altText ?? 'Utekos TechDown™',
          sizes: '(min-width: 1376px) 39rem, (min-width: 1024px) calc(50vw - 4rem), (min-width: 640px) calc(100vw - 4rem), calc(100vw - 2rem)',
          loading: 'lazy',
        })

        return (
          <Fragment key={url}>
            <label className={styles.thumbnail}>
              <input
                type="radio"
                name="techdown-photo"
                className="sr-only"
                defaultChecked={url === cover.url}
                aria-label={`Vis bilde ${index + 1} av ${images.length}`}
              />
              <Image src={url} alt="" width={80} height={100} />
            </label>
            {/* eslint-disable-next-line @next/next/no-img-element -- Optimized props from next/image. */}
            <img {...props} alt={props.alt} className={styles.image} />
          </Fragment>
        )
      })}
    </div>
  )
}

export default async function TechDownPresentation() {
  const product = campaign.techDown
  const trust = campaign.trust
  const [rating, commerce] = await Promise.all([
    getCampaignRating(product.productId),
    getCampaignCommerce(product.handle),
  ])
  // Bare kampanjens egne størrelser sendes til nettleseren.
  const tracked = product.variants.flatMap(variant => {
    const value = commerce?.variants[variant.id]
    return value ? [[variant.id, value] as const] : []
  })
  const previewVariantId =
    tracked.find(([id]) => id === commerce?.defaultVariantId)?.[0]
    ?? tracked[0]?.[0]

  return (
    <section
      id="bestselgere"
      aria-labelledby="techdown-heading"
      data-journey-section="purchase"
      data-tracking-list="julegaver-techdown"
      data-tracking-list-name="Julegaver – Utekos TechDown™"
      className={`${foundation.section} ${foundation.lightSurface}`}
    >
      <div
        className={`${foundation.container} ${styles.grid}`}
      >
        <header className={styles.intro}>
          <p className={styles.eyebrow}>
            En gave med omtanke
          </p>

          <h2
            id="techdown-heading"
            className={foundation.heading}
          >
            {product.name}
          </h2>

          <p className={foundation.lead}>
            Gi noen du er glad i mer tid til
            de gode øyeblikkene ute.
          </p>
          <div className={styles.priceBlock}>
            <div className={styles.priceRow}>
              <p className={styles.price}>
                {formatMoney(product.price)}
              </p>

              <a href="#kundeomtaler" className={styles.reviewSummary}>
                {rating && rating.count > 0 && (
                  <>
                    <span className={styles.stars} aria-hidden="true">
                      <span>★★★★★</span>
                      <span
                        className={styles.starsFilled}
                        style={{ width: `${rating.average / 5 * 100}%` }}
                      >
                        ★★★★★
                      </span>
                    </span>
                    <span>
                      <strong>
                        {rating.average.toLocaleString('nb-NO', { maximumFractionDigits: 2 })} av 5
                      </strong>
                      {' · '}
                      {rating.count}
                      {' '}
                      {rating.count === 1 ? 'kundeomtale' : 'kundeomtaler'}
                    </span>
                  </>
                )}
                <Image
                  src="/logo-judgme.svg"
                  alt="Judge.me"
                  width={1187}
                  height={224}
                  className={styles.reviewLogo}
                />
                <span className="sr-only">Les kundeomtalene</span>
              </a>
            </div>

            <div className={styles.delivery}>
              <p className="flex items-start gap-2">
                <Truck aria-hidden="true" className="mt-[0.2em] size-4 shrink-0" />
                <span>{trust.shippingLabel}</span>
              </p>
              <p className="flex items-start gap-2">
                <Timer aria-hidden="true" className="mt-[0.2em] size-4 shrink-0" />
                <span>{trust.deliveryLabel}</span>
              </p>
              <p className="flex items-start gap-2">
                <PackageCheck aria-hidden="true" className="mt-[0.2em] size-4 shrink-0" />
                <span>{trust.returnLabel}.</span>
              </p>
            </div>
          </div>
        </header>

        <TechDownGallery />

        <div className={styles.details}>
          <section className={styles.description} aria-label="Produktbeskrivelse">
            <p>
              I full lengde varmer TechDown™ helt ned til føttene når du sitter ute.
              Heis opp plagget eller gjør det om til en parkas før du går.
            </p>
            <details>
              <summary>
                <span className={styles.readMore}>Les mer</span>
                <span className={styles.readLess}>Les mindre</span>
                <ChevronDown size={18} strokeWidth={1.75} aria-hidden="true" />
              </summary>
              <div className={styles.descriptionBody}>
                <p>
                  Skal du hente mer kaffe? Trekk i snoren i livet for å heise
                  nederkanten opp til anklene.
                </p>
                <p>
                  Vil du gå en tur, kan du brette den nederste delen innover
                  og stramme snoren. Da får du en knelang parkas. De to glidelåsene
                  foran lar deg lufte uten å åpne hele plagget.
                </p>
                <a href="#techdown-3d-heading" className={styles.textLink}>
                  <Box size={18} strokeWidth={1.5} aria-hidden="true" />
                  Se alle tre lengdene i 3D
                </a>
              </div>
            </details>
          </section>

          <div className={styles.decision}>
            <TechDownPurchase
              handle={product.handle}
              productPath={product.path}
              variants={product.variants}
              tracking={
                previewVariantId
                  ? { previewVariantId, variants: Object.fromEntries(tracked) }
                  : undefined
              }
              sizeGuide={
                <div data-tracking-size-guide className="grid justify-self-start">
                  <OsCaravanSizeGuideDialog
                    content={getProductSizeGuideDialogContent({
                      handle: product.handle,
                      title: product.name,
                    })}
                    trackingData={{
                      product_handle: product.handle,
                      placement: 'julegaver-purchase',
                    }}
                    triggerClassName="min-h-11"
                  />
                </div>
              }
              reassurance={
                <div className={styles.purchaseConfidence}>
                  <strong>Gi gaven med trygghet</strong>

                  <p>Gratis størrelsesbytte</p>

                  <p>
                    Utvidet bytterett for julegaver
                    {' '}til {trust.exchangeDeadline}.
                  </p>

                  <Link
                    href="/frakt-og-retur#storrelsesbytte"
                    prefetch={false}
                    className={styles.textLink}
                  >
                    Se vilkårene for størrelsesbytte
                  </Link>
                </div>
              }
            />

            <div className={styles.payment}>
              <p>Betalingsalternativer i kassen</p>

              <ul
                className={styles.paymentMethods}
                aria-label="Betalingsmetoder"
              >
                <li>
                  <KlarnaLogo
                    role="img"
                    aria-label="Klarna"
                  />
                </li>

                <li>
                  <VippsLogo
                    role="img"
                    aria-label="Vipps"
                  />
                </li>

                {[
                  ['mastercard', 'Mastercard'],
                  ['google-pay', 'Google Pay'],
                  ['apple-pay', 'Apple Pay'],
                  ['visa', 'Visa'],
                ].map(([icon, name]) => (
                  <li key={icon}>
                    <Image
                      src={`/assets/payments/${icon}.svg`}
                      alt={name}
                      width={60}
                      height={40}
                      unoptimized
                    />
                  </li>
                ))}
              </ul>
            </div>

          </div>

          <Link
            href={product.path}
            prefetch={false}
            className={styles.textLink}
          >
            Utforsk alle produktdetaljene
          </Link>
        </div>
      </div>
    </section>
  )
}
