import { useRef } from 'react'
import styles from './Uses.module.css'
import { content } from '@/data/content'
import { UsesSignalMorph } from './UsesSignalMorph'

interface UsesProps {
  sectionRef: React.RefObject<HTMLElement>
}

export function Uses({ sectionRef }: UsesProps) {
  const headlineRef = useRef<HTMLHeadingElement>(null)

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="uses"
      className={styles.section}
      aria-labelledby="uses-heading"
    >
      <div className={styles.content}>
        <div className={styles.visualColumn}>
          <UsesSignalMorph />
        </div>

        <div className={styles.copyColumn}>
          <p className={styles.eyebrow}>{content.uses.eyebrow}</p>
          <h2 id="uses-heading" ref={headlineRef} className={styles.headline}>
            {content.uses.headline}
          </h2>
          <ul className={styles.nodeList} role="list">
            {content.uses.nodes.map((node) => (
              <li key={node.index} className={styles.nodeItem}>
                <span className={styles.nodeIndex} aria-hidden="true">{node.index}</span>
                <div>
                  <h3 className={styles.nodeTitle}>{node.title}</h3>
                  <p className={styles.nodeBody}>{node.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
