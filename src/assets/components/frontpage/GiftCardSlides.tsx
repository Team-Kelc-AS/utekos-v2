'use client';

import { Children, useEffect, useState, type ReactNode } from 'react';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious, type CarouselApi } from '@/components/ui/carousel';
import styles from './GiftCardCarousel.module.css';

export function GiftCardSlides({ children, startIndex }: { children: ReactNode; startIndex: number }) {
  const count = Children.count(children);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(startIndex);

  useEffect(() => {
    if (!api) return;
    const select = () => setCurrent(api.selectedScrollSnap());
    api.on('select', select).on('reInit', select);
    return () => {
      api.off('select', select).off('reInit', select);
    };
  }, [api]);

  return (
    <Carousel
      className={styles.carousel}
      aria-label="Gavekort"
      setApi={setApi}
      opts={{
        align: 'center',
        startIndex,
        loop: count >= 3,
        containScroll: false,
        breakpoints: {
          '(min-width: 768px)': { active: false },
          '(prefers-reduced-motion: reduce)': { duration: 0 },
        },
      }}
    >
      <CarouselContent className={styles.rail} data-start={startIndex}>
        {Children.map(children, (card, index) => (
          <CarouselItem className={styles.slide} data-current={index === current} aria-label={`${index + 1} av ${count}`}>
            {card}
          </CarouselItem>
        ))}
      </CarouselContent>
      {count > 1 && (
        <div className={styles.controls}>
          <CarouselPrevious aria-label="Forrige gavekort" />
          <CarouselNext aria-label="Neste gavekort" />
        </div>
      )}
    </Carousel>
  );
}
