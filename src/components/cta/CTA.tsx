import { useRef } from 'react'
import styles from './CTA.module.css'
import { content } from '@/data/content'

interface CTAProps {
  sectionRef: React.RefObject<HTMLElement>
}

export function CTA({ sectionRef }: CTAProps) {
  const innerRef = useRef<HTMLDivElement>(null)

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="contact"
      className={styles.section}
      aria-labelledby="cta-heading"
    >
      <div ref={innerRef} className={styles.inner}>
        <p className={styles.eyebrow}>NEUROSCIENCE RESEARCH PLATFORM</p>

        <h2 id="cta-heading" className={styles.brand}>
          {content.cta.headline}
        </h2>

        <p className={styles.subline}>{content.cta.subline}</p>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} type="button">
            {content.cta.button}
          </button>
        </div>
      </div>

      <span className={styles.coords} aria-hidden="true">
        48.8566° N, 2.3522° E — MEMORIES LAB 2024
      </span>
    </section>
  )
}
