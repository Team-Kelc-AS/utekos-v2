'use client'

import Image from 'next/image'
import { useState } from 'react'

const images = [
  { color: 'kobber', src: '/images/gaveguide/gavekort-kobber.webp', alt: 'Utekos kobbergavekort med skoggrønn sløyfe' },
  { color: 'marinebla', src: '/images/gaveguide/gavekort-marinebla.webp', alt: 'Utekos gavekort i mørk marineblå' },
  { color: 'skogsgronn', src: '/images/gaveguide/gavekort-skogsgronn.webp', alt: 'Utekos gavekort i skogsgrønt med kobberfolie' },
] as const

export default function GiftCardGallery() {
  const [selected, setSelected] = useState(0)
  return (
    <div className="grid min-w-0 gap-3">
      <Image src={images[selected].src} alt={images[selected].alt} width={1254} height={1254} sizes="(min-width: 1024px) 40rem, 100vw" className="w-full rounded-xl" />
      <div role="group" aria-label="Gavekortbilder" className="flex gap-2">
        {images.map(({ color, src, alt }, index) => (
          <button key={src} data-card={color} type="button" onClick={() => setSelected(index)}
            aria-label={alt} aria-pressed={selected === index}
            className="cursor-pointer rounded-md border-2 border-transparent p-0.5 aria-pressed:border-current">
            <Image src={src} alt="" width={60} height={60} className="rounded-sm" />
          </button>
        ))}
      </div>
    </div>
  )
}
