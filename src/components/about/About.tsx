import { useRef } from 'react'
import styles from './About.module.css'
import { content } from '@/data/content'
import { SignalConvergence } from './SignalConvergence'
import aboutPlateSrc from '@/assets/visuals/neuroscience/about-organic-plate.svg'

interface AboutProps {
  sectionRef: React.RefObject<HTMLElement>
}

export function About({ sectionRef }: AboutProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null)

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="about"
      className={styles.section}
      aria-labelledby="about-heading"
    >
      <div className={styles.content}>
        <div className={styles.visualColumn}>
          <figure className={styles.bioPlate} data-about-bio-plate>
            <img src={aboutPlateSrc} alt="" loading="lazy" />
          </figure>
          <SignalConvergence />
        </div>

        <div className={styles.copyColumn}>
          <p className={styles.eyebrow}>{content.about.eyebrow}</p>
          <h2 id="about-heading" ref={headlineRef} className={styles.headline}>
            {content.about.headline}
          </h2>
          <p className={styles.body}>{content.about.body}</p>
        </div>
      </div>
    </section>
  )
}
