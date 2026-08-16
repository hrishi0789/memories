import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import styles from './Hero.module.css'
import { content } from '@/data/content'
import { splitWords } from '@/utils/splitText'
import heroContoursSrc from '@/assets/visuals/neuroscience/hero-neural-contours.svg'

interface HeroProps {
  sectionRef: React.RefObject<HTMLElement>
}

export function Hero({ sectionRef }: HeroProps) {
  const eyebrowRef = useRef<HTMLParagraphElement>(null)
  const sublineRef = useRef<HTMLParagraphElement>(null)
  const ctaRef = useRef<HTMLAnchorElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const lineRefs = useRef<HTMLElement[]>([])
  const headlineRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    // Split each headline line's <em> into word spans
    const wordInners: HTMLElement[] = []
    lineRefs.current.forEach((em) => {
      const words = splitWords(em)
      wordInners.push(...words)
    })

    // Set initial state: words translated down (clipped by parent overflow:hidden)
    gsap.set(wordInners, { y: '110%' })

    const tl = gsap.timeline({ delay: 0.15 })

    // Words cascade up with tight stagger
    tl.to(wordInners, {
      y: '0%',
      duration: 0.85,
      stagger: 0.045,
      ease: 'power4.out',
    })
    .to(eyebrowRef.current, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, '-=0.5')
    .to(sublineRef.current, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }, '-=0.45')
    .to(ctaRef.current, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }, '-=0.4')
    .to(labelRef.current, { opacity: 1, duration: 0.45 }, '-=0.2')

    return () => { tl.kill() }
  }, [])

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      id="hero"
      className={styles.section}
      aria-labelledby="hero-heading"
    >
      {/* Left column: text */}
      <div className={styles.textCol}>
        <p ref={eyebrowRef} className={styles.eyebrow} aria-hidden="true">
          {content.hero.eyebrow}
        </p>

        <h1 id="hero-heading" className={styles.headline}>
          {content.hero.headline.map((line, i) => (
            <span key={i}>
              <em
                ref={(el) => { if (el) lineRefs.current[i] = el }}
              >
                {line}
              </em>
            </span>
          ))}
        </h1>

        <p ref={sublineRef} className={styles.subline}>
          {content.hero.subline}
        </p>

        <a ref={ctaRef} href="#research" className={styles.ctaButton}>
          {content.hero.cta}
        </a>
      </div>

      {/* Right column: 3D human model occupies this space (rendered by Canvas) */}
      <div className={styles.visualLayer} aria-hidden="true">
        <img
          src={heroContoursSrc}
          alt=""
          className={styles.contourAsset}
          loading="eager"
        />
        <div className={styles.annotationTag}>ANATOMICAL SIGNAL MAP</div>
      </div>

      <span ref={labelRef} className={styles.label} aria-hidden="true">
        SCROLL TO EXPLORE
      </span>
    </section>
  )
}
