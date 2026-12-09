import Image from 'next/image'
import Link from 'next/link'
import Breadcrumbs from '@/components/Breadcrumbs'
import SupportJsonLd from '@/components/SupportJsonLd'
import { SnapCameraTryOn } from '@/components/snap-camera/SnapCameraTryOn'
import { buildSupportMetadata } from '@/lib/seo/buildSupportMetadata'
import { supportPages } from '@/lib/seo/supportPages'
import { TechDownFittingRoom } from './TechDownFittingRoom'
import styles from './room.module.css'

export const metadata = buildSupportMetadata('fittingRoom')

export default function FittingRoomPage() {
  const cameraEnabled = Boolean(process.env.NEXT_PUBLIC_SNAP_CAMERA_KIT_API_TOKEN?.trim() && process.env.NEXT_PUBLIC_SNAP_CAMERA_KIT_LENS_GROUP_ID?.trim())
  return (
    <article className={styles.room}>
      <SupportJsonLd page="fittingRoom" />
      <div className={styles.wrap}>
        <Breadcrumbs items={supportPages.fittingRoom.breadcrumbs} />
        <header className={styles.hero}>
          <div className={styles.copy}>
            <p className={styles.brand}>Utekos TechDown™</p>
            <h1>Prøverom<span>met.</span></h1>
            <p className={styles.lead}>Fra parkas til full lengde. Se hvor plagget treffer ved din høyde, og finn størrelsen for dine turer.</p>
            <nav className={styles.actions} aria-label="Velg visning">
              <a href="#proverom">Sammenlign i 3D <span aria-hidden="true">↓</span></a>
              {cameraEnabled && <a href="#kamera">TechDown Camera <span aria-hidden="true">↗</span></a>}
            </nav>
          </div>
          <figure className={styles.figure}>
            <Image src="/images/promise/techdown-kristoffer-1080.webp" alt="TechDown i full lengde rundt bena på en sittende person." fill sizes="(max-width: 680px) 100vw, 55vw" priority />
            <figcaption>TechDown™ &nbsp; / &nbsp; Full lengde</figcaption>
          </figure>
        </header>
        <TechDownFittingRoom />
        <div id="kamera" className={styles.camera}><SnapCameraTryOn /></div>
        <Link className={styles.back} href="/handlehjelp/storrelsesguide#tech-down-measurements">Se alle plaggmål i størrelsesguiden <span aria-hidden="true">→</span></Link>
      </div>
    </article>
  )
}
