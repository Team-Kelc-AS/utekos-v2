'use client'

import useEmblaCarousel from 'embla-carousel-react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'

import styles from '../_styles/reviews.module.css'

type Props = {
  cards: { author: string; image: ReactNode }[]
  children: ReactNode
}

export default function ReviewCarousel({ cards, children }: Props) {
  const [viewport, api] = useEmblaCarousel({
    loop: true,
    startIndex: 1,
    align: 'center',
    breakpoints: {
      '(min-width: 1024px)': { align: (_, slideWidth) => slideWidth },
      '(prefers-reduced-motion: reduce)': { duration: 0 },
    },
  })
  const [selected, setSelected] = useState(0)
  // Keep a predecessor on screen before hydration. Embla needs a spare
  // slide beyond the four visible on desktop to loop without a gap.
  const count = cards.length
  const slides = Array.from({ length: count < 5 ? count * 2 : count },
    (_, i) => cards[(i + count - 1) % count])

  useEffect(() => {
    if (!api) return
    const select = () => setSelected((api.selectedScrollSnap() + count - 1) % count)
    const depth = () => {
      const nodes = api.slideNodes()
      const position = api.scrollProgress() * nodes.length
      nodes.forEach((node, i) => {
        const distance = Math.abs(position - i)
        const focus = Math.max(0, 1 - Math.min(distance, nodes.length - distance))
        node.style.setProperty('--focus', focus.toFixed(3))
      })
    }
    // Advance only once per horizontal trackpad gesture, including inertia.
    let lastWheel = -Infinity
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      event.preventDefault()
      const elapsed = event.timeStamp - lastWheel
      lastWheel = event.timeStamp
      if (elapsed < 140) return
      if (event.deltaX > 0) api?.scrollNext()
      else api?.scrollPrev()
    }
    const root = api.rootNode()
    root.addEventListener('wheel', wheel, { passive: false })
    api.on('select', select).on('scroll', depth).on('reInit', depth)
    depth()
    return () => {
      root.removeEventListener('wheel', wheel)
      api.off('select', select).off('scroll', depth).off('reInit', depth)
    }
  }, [api, count])

  return (
    <div
      role="group"
      aria-roledescription="karusell"
      aria-label="Kundeomtaler"
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        if (event.key === 'ArrowRight') api?.scrollNext()
        else api?.scrollPrev()
      }}
    >
      <div className={styles.viewport} ref={viewport}>
        <ul className={styles.track} role="list">
          {slides.map((card, i) => (
            <li key={i} aria-hidden={i >= count || undefined}>
              {card.image}
            </li>
          ))}
        </ul>
      </div>
      <footer className={styles.footer}>
        {children}
        <div className={styles.controls}>
          <button type="button" aria-label="Forrige omtale" onClick={() => api?.scrollPrev()}>
            <ChevronLeft size={20} aria-hidden />
          </button>
          <span role="status" aria-atomic="true">
            <span className="sr-only">{cards[selected].author}, omtale </span>
            {selected + 1} / {count}
          </span>
          <button type="button" aria-label="Neste omtale" onClick={() => api?.scrollNext()}>
            <ChevronRight size={20} aria-hidden />
          </button>
        </div>
      </footer>
    </div>
  )
}
