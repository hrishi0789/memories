import { useRef } from 'react'
import styles from './Research.module.css'
import { content } from '@/data/content'
import { ResearchGraph } from './ResearchGraph'
import researchMeshSrc from '@/assets/visuals/neuroscience/research-neural-mesh.svg'

interface ResearchProps {
  sectionRef: React.RefObject<HTMLElement>
}

export function Research({ sectionRef }: ResearchProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null)

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="research"
      className={styles.section}
      aria-labelledby="research-heading"
    >
      <div className={styles.content}>
        <div className={styles.copyColumn}>
          <p className={styles.eyebrow}>{content.research.eyebrow}</p>
          <h2 id="research-heading" ref={headlineRef} className={styles.headline}>
            {content.research.headline}
          </h2>
          <p className={styles.body}>{content.research.body}</p>

          <dl className={styles.stats}>
            {content.research.stats.map((stat, i) => (
              <div key={i} className={styles.stat}>
                <dt className={styles.statValue}>{stat.value}</dt>
                <dd className={styles.statLabel}>{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className={styles.visualColumn}>
          <img
            src={researchMeshSrc}
            alt=""
            className={styles.supportMesh}
            data-research-support-mesh
            loading="lazy"
          />
          <ResearchGraph />
        </div>
      </div>
    </section>
  )
}
