'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import styles from './storefront.module.css';

type Slide = { line: string; image: string; mobileImage: string; href: string };

export default function ResellerHero({ slides, children }: { slides: Slide[]; children: ReactNode }) {
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hero = useRef<HTMLElement>(null);
  const active = slides[current];

  useEffect(() => {
    if (!playing || slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const interval = window.setInterval(() => {
      if (document.hidden || hero.current?.matches(':focus-within')) return;
      setCurrent(index => (index + 1) % slides.length);
    }, 7500);
    return () => window.clearInterval(interval);
  }, [playing, slides.length]);

  return (
    <section ref={hero} className={styles.hero} aria-labelledby="revenda-heading">
      <div className={styles.heroMedia} aria-hidden>
        {slides.map(({ line, image, mobileImage }, index) => (
          <div key={line} data-current={index === current} className={styles.heroSlide}>
            <picture>
              <source media="(max-width: 700px)" srcSet={mobileImage} />
              <Image
                src={image}
                alt=""
                fill
                sizes="100vw"
                loading="eager"
                fetchPriority={index === 0 ? 'high' : 'auto'}
              />
            </picture>
          </div>
        ))}
      </div>
      <div className={styles.frame + ' ' + styles.heroGrid}>
        <div className={styles.heroContent}>{children}</div>
        {active && (
          <div className={styles.slideControls} role="group" aria-label="Linhas em destaque">
            <div className="flex flex-wrap items-center gap-2">
              {slides.map(({ line }, index) => (
                <button
                  key={line}
                  type="button"
                  className={styles.slideSelector}
                  aria-pressed={index === current}
                  onClick={() => { setCurrent(index); setPlaying(false); }}
                >
                  {line}
                </button>
              ))}
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={() => setPlaying(value => !value)}
                  aria-label={playing ? 'Pausar slides' : 'Reproduzir slides'}
                  className={styles.slideSelector + ' motion-reduce:hidden!'}
                >
                  {playing ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}
                </button>
              )}
            </div>
            <Link href={active.href} prefetch={false} className="text-sm font-semibold underline underline-offset-4">
              Conhecer a linha {active.line}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
