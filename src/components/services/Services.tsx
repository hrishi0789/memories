import { useEffect, useRef, useState } from 'react'
import styles from './Services.module.css'
import { content } from '@/data/content'
import { StressResponse } from './StressResponse'
import biomarkerGridSrc from '@/assets/visuals/neuroscience/services-biomarker-grid.svg'

interface ServicesProps {
  sectionRef: React.RefObject<HTMLElement>
  onStressChange?: (value: number) => void
}

export function Services({ sectionRef, onStressChange }: ServicesProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null)
  const [stress, setStress] = useState(0.42)

  useEffect(() => {
    onStressChange?.(stress)
  }, [stress, onStressChange])

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="services"
      className={styles.section}
      aria-labelledby="services-heading"
    >
      <div className={styles.content}>
        <div className={styles.copyColumn}>
          <p className={styles.eyebrow}>{content.services.eyebrow}</p>
          <h2 id="services-heading" ref={headlineRef} className={styles.headline}>
            {content.services.headline}
          </h2>
          <ul className={styles.serviceList} role="list">
            {content.services.items.map((item) => (
              <li key={item.index} className={styles.serviceItem}>
                <span className={styles.serviceIndex} aria-hidden="true">{item.index}</span>
                <div className={styles.serviceBody}>
                  <h3 className={styles.serviceTitle}>{item.title}</h3>
                  <p className={styles.serviceText}>{item.body}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className={styles.sliderCluster}>
            <div className={styles.sliderHeader}>
              <span className={styles.sliderLabel}>Stress load</span>
              <span className={styles.sliderValue}>{Math.round(stress * 100)}%</span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(stress * 100)}
              onChange={(event) => setStress(Number(event.target.value) / 100)}
              className={styles.sliderInput}
              aria-label="Stress load"
            />

            <div className={styles.sliderLegend}>
              <span>{content.services.sliderLabel.low}</span>
              <span>{content.services.sliderLabel.high}</span>
            </div>
            <p className={styles.disclaimer}>{content.services.disclaimer}</p>
          </div>
        </div>

        <div className={styles.visualColumn}>
          <img
            src={biomarkerGridSrc}
            alt=""
            className={styles.supportGrid}
            data-services-support-grid
            loading="lazy"
          />
          <StressResponse stress={stress} />
        </div>
      </div>
    </section>
  )
}
