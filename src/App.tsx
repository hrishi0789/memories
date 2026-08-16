import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { Experience, type ExperienceHandle } from '@/three/Experience'
import { Navigation } from '@/components/navigation/Navigation'
import { Hero } from '@/components/hero/Hero'
import { Research } from '@/components/research/Research'
import { About } from '@/components/about/About'
import { Services } from '@/components/services/Services'
import { Uses } from '@/components/uses/Uses'
import { CTA } from '@/components/cta/CTA'
import { Loader } from '@/components/ui/Loader'
import { Cursor } from '@/components/ui/Cursor'
import { buildScrollTimeline } from '@/animations/scrollTimeline'
import styles from './App.module.css'

gsap.registerPlugin(ScrollTrigger)

export default function App() {
  const [loadProgress, setLoadProgress] = useState(0)
  const [loaded, setLoaded] = useState(false)

  const experienceRef = useRef<ExperienceHandle>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const lenisRef = useRef<InstanceType<typeof Lenis> | null>(null)
  const goToSceneRef = useRef<((index: number) => void) | null>(null)
  const isDarkRef = useRef(false)
  const scrollProgress = useRef(0)
  const stressRef = useRef(0.3)

  // Section refs
  const heroRef = useRef<HTMLElement>(null)
  const researchRef = useRef<HTMLElement>(null)
  const aboutRef = useRef<HTMLElement>(null)
  const servicesRef = useRef<HTMLElement>(null)
  const usesRef = useRef<HTMLElement>(null)
  const ctaRef = useRef<HTMLElement>(null)

  // Simulate load progress until Three.js assets are ready
  useEffect(() => {
    let p = 0
    const interval = setInterval(() => {
      p += 8 + Math.random() * 12
      if (p >= 95) {
        clearInterval(interval)
        p = 95
      }
      setLoadProgress(Math.min(p, 95))
    }, 100)
    return () => clearInterval(interval)
  }, [])

  // Once Three.js canvas mounts and reports ready, finish load
  useEffect(() => {
    const handler = () => {
      setLoadProgress(100)
      setTimeout(() => setLoaded(true), 600)
    }
    window.addEventListener('canvas-ready', handler)
    return () => window.removeEventListener('canvas-ready', handler)
  }, [])

  // Setup Lenis + GSAP ScrollTrigger integration
  useEffect(() => {
    if (!loaded || !wrapperRef.current || !experienceRef.current) return

    const lenis = new Lenis({
      lerp: 0.07,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    lenis.on('scroll', ScrollTrigger.update)

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000)
    })
    gsap.ticker.lagSmoothing(0)

    const { cleanup, goToScene } = buildScrollTimeline({
      experience: experienceRef.current,
      isDarkRef,
      wrapper: wrapperRef.current,
      lenis,
    })
    goToSceneRef.current = goToScene

    return () => {
      cleanup()
      lenis.destroy()
      lenisRef.current = null
      goToSceneRef.current = null
    }
  }, [loaded])

  // Intercept nav anchor clicks — fire scene directly and jump to correct scroll position
  useEffect(() => {
    // Each pin occupies 2×vh (100vh content + 100vh spacer added by ScrollTrigger pin)
    // hero is at 0, research at 1×vh, about at 3×vh, services at 5×vh, uses at 7×vh, cta at 9×vh
    const sectionMap: Record<string, { sceneIndex: number; scrollMultiple: number }> = {
      research: { sceneIndex: 0, scrollMultiple: 1 },
      about:    { sceneIndex: 1, scrollMultiple: 3 },
      services: { sceneIndex: 2, scrollMultiple: 5 },
      contact:  { sceneIndex: 4, scrollMultiple: 9 },
    }
    const onClick = (e: MouseEvent) => {
      const anchor = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!anchor) return
      const id = anchor.getAttribute('href')!.slice(1)
      const entry = sectionMap[id]
      if (!entry) return
      e.preventDefault()
      lenisRef.current?.start()
      lenisRef.current?.scrollTo(entry.scrollMultiple * window.innerHeight, { immediate: true })
      ScrollTrigger.update()
      goToSceneRef.current?.(entry.sceneIndex)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Update stress level from Services slider (no longer drives SceneState directly)
  const handleStressChange = (val: number) => {
    stressRef.current = val
  }

  return (
    <>
      <Cursor />
      <Loader progress={loadProgress} visible={!loaded} />

      <div ref={wrapperRef} className={styles.wrapper}>
        {/* Fixed Three.js canvas — full viewport */}
        <div className={styles.canvasContainer}>
          <Experience
            ref={experienceRef}
            className={styles.canvas}
          />
        </div>

        {/* Navigation — always on top */}
        <Navigation scrollProgress={scrollProgress} isDark={isDarkRef} />

        {/* Scroll sections — each pin-* div is the scroll trigger target */}

        {/* HERO */}
        <div id="pin-hero-research" className={styles.pinBlock}>
          <Hero sectionRef={heroRef} />
        </div>

        {/* RESEARCH */}
        <div id="pin-research" className={styles.pinBlock}>
          <Research sectionRef={researchRef} />
        </div>

        {/* ABOUT */}
        <div id="pin-about" className={styles.pinBlock}>
          <About sectionRef={aboutRef} />
        </div>

        {/* SERVICES */}
        <div id="pin-services" className={styles.pinBlock}>
          <Services sectionRef={servicesRef} onStressChange={handleStressChange} />
        </div>

        {/* USES */}
        <div id="pin-uses" className={styles.pinBlock}>
          <Uses sectionRef={usesRef} />
        </div>

        {/* CTA */}
        <div id="pin-cta" className={styles.pinBlock}>
          <CTA sectionRef={ctaRef} />
        </div>
      </div>
    </>
  )
}
