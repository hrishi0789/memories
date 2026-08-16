import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { ExperienceHandle, SceneState } from '@/three/Experience'
import { splitWords } from '@/utils/splitText'

gsap.registerPlugin(ScrollTrigger)

export interface ScrollTimelineConfig {
  experience: ExperienceHandle
  isDarkRef: React.MutableRefObject<boolean>
  wrapper: HTMLElement
  lenis: { stop: () => void; start: () => void }
}

// Camera + orbit definition for each scene
interface SceneDef {
  trigger: string
  dark: boolean
  cam: SceneState['cameraProxy']
  particleSpeed: number
  orbitX: number
  orbitY: number
  orbitR: number
  // CSS selectors for text elements to animate in/out
  textSelectors: string
}

const SCENES: SceneDef[] = [
  {
    trigger: '#pin-research',
    dark: true,
    cam: { px: 1.8, py: -0.6, pz: 5.0, tx: -0.4, ty: 0.6, tz: 0, fov: 52 },
    particleSpeed: 1.2,
    orbitX: 2.8, orbitY: 0.2, orbitR: 5.5,
    textSelectors: '#research .scene-words, #research .scene-support',
  },
  {
    trigger: '#pin-about',
    dark: true,
    cam: { px: -2.0, py: 1.2, pz: 4.5, tx: 0.3, ty: -0.4, tz: 0, fov: 49 },
    particleSpeed: 1.0,
    orbitX: -2.8, orbitY: -0.5, orbitR: 5.5,
    textSelectors: '#about .scene-words, #about .scene-support',
  },
  {
    trigger: '#pin-services',
    dark: true,
    cam: { px: 2.2, py: -1.4, pz: 4.0, tx: -0.5, ty: 1.0, tz: 0, fov: 54 },
    particleSpeed: 1.3,
    orbitX: 2.8, orbitY: 0.8, orbitR: 5.0,
    textSelectors: '#services .scene-words, #services .scene-support',
  },
  {
    trigger: '#pin-uses',
    dark: true,
    cam: { px: 1.6, py: 1.8, pz: 4.2, tx: -0.6, ty: -0.2, tz: 0, fov: 47 },
    particleSpeed: 0.95,
    orbitX: -2.8, orbitY: 0.0, orbitR: 5.0,
    textSelectors: '#uses .scene-words, #uses .scene-support',
  },
  {
    trigger: '#pin-cta',
    dark: true,
    cam: { px: 0, py: 0, pz: 7.5, tx: 0, ty: 0, tz: 0, fov: 46 },
    particleSpeed: 0.55,
    orbitX: 0, orbitY: 0, orbitR: 5.5,
    textSelectors: '#contact .scene-words, #contact .scene-support',
  },
]

const CAM_DURATION = 0.45  // fast scene transition
const HOLD_AFTER_TEXT = 0  // no hold — scroll is never locked
const SECTION_TEXT_DURATION = 0.42
const SECTION_TEXT_STAGGER = 0.03
const GRAPH_DURATION = 0.5
const SIGNAL_DURATION = 0.55
const STRESS_DURATION = 0.55
const USES_DURATION = 0.55

export function buildScrollTimeline(config: ScrollTimelineConfig) {
  const { experience, isDarkRef, lenis } = config

  const state: SceneState = {
    humanOpacity: 1,
    particleOpacity: 1,
    particleSize: 1,
    particleSpeed: 1,
    particleOrbitRadiusMax: 1.4,   // hero: tight halo
    particleAvoidTarget: null,
    cameraProxy: { px: 0, py: 0.3, pz: 6, tx: 0, ty: 0.3, tz: 0, fov: 48 },
    bgColor: '#f5f5f0',
  }

  const bg = { r: 245, g: 245, b: 240 }
  const syncBg = () => {
    state.bgColor = `rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`
  }
  syncBg()

  const avoid = { x: 0, y: 0, z: 0, r: 0, active: 0 }
  const syncAvoid = () => {
    state.particleAvoidTarget = avoid.active > 0.01
      ? { x: avoid.x, y: avoid.y, z: avoid.z, r: avoid.r }
      : null
  }

  // Compute head world position using the same viewport math as HumanModel
  const computeHeadOrbit = () => {
    const cam = state.cameraProxy
    const fovRad = (48 * Math.PI) / 180
    const worldH = 2 * Math.tan(fovRad / 2) * cam.pz
    const worldW = worldH * (window.innerWidth / window.innerHeight)
    const modelX = worldW * 0.22
    const modelY = -(worldH / 2)
    const modelScale = (worldH * 0.95) / 1.8
    const headY = modelY + modelScale * 1.8 * 0.85
    return { x: modelX, y: headY }
  }

  // Set orbit centre before ticker starts so frame 0 already has the halo position
  const headPos = computeHeadOrbit()
  Object.assign(avoid, { x: headPos.x, y: headPos.y, z: -1.5, r: 1.5, active: 1 })
  syncAvoid()

  const syncTicker = () => { syncAvoid(); experience.setState(state) }
  gsap.ticker.add(syncTicker)

  function getSceneTextNodes(scene: SceneDef) {
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return { words: [] as HTMLElement[], support: [] as HTMLElement[] }

    const words = Array.from(trigger.querySelectorAll<HTMLElement>('.word-inner'))
    const support = Array.from(trigger.querySelectorAll<HTMLElement>('.scene-support'))
    return { words, support }
  }

  function setSectionTextState(scene: SceneDef, hidden: boolean) {
    const { words, support } = getSceneTextNodes(scene)
    const wordsTarget = words.length ? words : []
    const supportTarget = support.length ? support : []

    if (wordsTarget.length) {
      gsap.killTweensOf(wordsTarget)
      gsap.set(wordsTarget, {
        y: hidden ? '110%' : '0%',
        x: 0,
        opacity: hidden ? 0 : 1,
        filter: hidden ? 'blur(8px)' : 'blur(0px)',
        clearProps: hidden ? 'filter' : 'none',
      })
    }

    if (supportTarget.length) {
      gsap.killTweensOf(supportTarget)
      gsap.set(supportTarget, {
        y: hidden ? 18 : 0,
        x: 0,
        opacity: hidden ? 0 : 1,
        filter: hidden ? 'blur(4px)' : 'blur(0px)',
      })
    }
  }

  // ─── Helper: split and set initial hidden state on a section's text ───────
  function prepSection(scene: SceneDef) {
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const headings = trigger.querySelectorAll<HTMLElement>('h1, h2')
    headings.forEach((h) => {
      h.classList.add('scene-words')
      splitWords(h)
    })

    const supports = trigger.querySelectorAll<HTMLElement>(
      'p, dl, ul, .serviceItem, .nodeItem, .stat, .actions, button'
    )
    supports.forEach((el) => el.classList.add('scene-support'))

    setSectionTextState(scene, true)

    if (scene.trigger === '#pin-research') {
      const supportMesh = trigger.querySelector<HTMLElement>('[data-research-support-mesh]')
      const graphRoot = trigger.querySelector<HTMLElement>('[data-research-graph-root]')
      const grid = trigger.querySelector<SVGGElement>('[data-research-graph-grid]')
      const axis = trigger.querySelector<SVGGElement>('[data-research-graph-axis]')
      const annotation = trigger.querySelector<SVGGElement>('[data-research-graph-annotation]')
      const highlight = trigger.querySelector<SVGRectElement>('[data-research-graph-highlight]')
      const cognitionPath = trigger.querySelector<SVGPathElement>('[data-research-graph-cognition]')
      const stressPath = trigger.querySelector<SVGPathElement>('[data-research-graph-stress]')
      const scanLine = trigger.querySelector<SVGLineElement>('[data-research-graph-scanline]')
      const marker = trigger.querySelector<SVGGElement>('[data-research-graph-marker]')
      const tooltip = trigger.querySelector<SVGGElement>('[data-research-graph-tooltip]')

      graphRoot?.setAttribute('data-active', 'false')
      gsap.set(supportMesh, { autoAlpha: 0, y: 10, scale: 0.98 })
      if (graphRoot) gsap.set(graphRoot, { autoAlpha: 0, y: 30, scale: 0.96 })
      gsap.set([grid, axis, annotation, highlight], { autoAlpha: 0 })
      gsap.set([scanLine, marker, tooltip], { autoAlpha: 0 })

      if (cognitionPath) {
        const len = cognitionPath.getTotalLength()
        gsap.set(cognitionPath, { strokeDasharray: len, strokeDashoffset: len })
      }
      if (stressPath) {
        const len = stressPath.getTotalLength()
        gsap.set(stressPath, { strokeDasharray: len, strokeDashoffset: len })
      }
    }

    if (scene.trigger === '#pin-about') {
      const bioPlate = trigger.querySelector<HTMLElement>('[data-about-bio-plate]')
      const signalRoot = trigger.querySelector<HTMLElement>('[data-about-signal-root]')
      const waveLayer = trigger.querySelector<SVGGElement>('[data-about-signal-wave-layer]')
      const rings = trigger.querySelector<SVGGElement>('[data-about-signal-rings]')
      const labels = trigger.querySelector<SVGGElement>('[data-about-signal-labels]')
      const coherent = trigger.querySelector<SVGPathElement>('[data-about-signal-coherent]')
      const convergedLabel = trigger.querySelector<SVGGElement>('[data-about-signal-converged-label]')
      const pointer = trigger.querySelector<SVGGElement>('[data-about-signal-pointer]')
      const waves = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-about-wave]'))

      signalRoot?.setAttribute('data-active', 'false')
      signalRoot?.setAttribute('data-progress', '0')
      gsap.set(bioPlate, { autoAlpha: 0, y: 12, scale: 0.98, filter: 'blur(8px)' })
      if (signalRoot) gsap.set(signalRoot, { autoAlpha: 0, y: 28, scale: 0.96 })
      gsap.set([waveLayer, rings, labels], { autoAlpha: 0 })
      gsap.set([coherent, convergedLabel, pointer], { autoAlpha: 0 })

      waves.forEach((wave) => {
        const len = wave.getTotalLength()
        gsap.set(wave, { strokeDasharray: len, strokeDashoffset: len })
      })

      if (coherent) {
        const len = coherent.getTotalLength()
        gsap.set(coherent, { strokeDasharray: len, strokeDashoffset: len })
      }
    }

    if (scene.trigger === '#pin-services') {
      const supportGrid = trigger.querySelector<HTMLElement>('[data-services-support-grid]')
      const stressRoot = trigger.querySelector<HTMLElement>('[data-services-stress-root]')
      const readout = trigger.querySelector<HTMLElement>('[data-services-stress-readout]')
      const grid = trigger.querySelector<SVGGElement>('[data-services-stress-grid]')
      const particles = trigger.querySelector<SVGGElement>('[data-services-stress-particles]')
      const waveMain = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-services-stress-wave-main]'))
      const waveSecondary = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-services-stress-wave-secondary]'))
      const pointer = trigger.querySelector<SVGGElement>('[data-services-stress-pointer]')

      stressRoot?.setAttribute('data-active', 'false')
      stressRoot?.setAttribute('data-progress', '0')
      gsap.set(supportGrid, { autoAlpha: 0, y: 10, scale: 0.985 })
      if (stressRoot) gsap.set(stressRoot, { autoAlpha: 0, y: 24, scale: 0.965 })
      gsap.set([readout, grid, particles], { autoAlpha: 0 })
      gsap.set(pointer, { autoAlpha: 0 })

      ;[...waveMain, ...waveSecondary].forEach((wave) => {
        const len = wave.getTotalLength()
        gsap.set(wave, { strokeDasharray: len, strokeDashoffset: len })
      })
    }

    if (scene.trigger === '#pin-uses') {
      const morphRoot = trigger.querySelector<HTMLElement>('[data-uses-morph-root]')
      const labels = trigger.querySelector<HTMLElement>('[data-uses-morph-labels]')
      const mesh = trigger.querySelector<SVGGElement>('[data-uses-morph-mesh]')
      const rings = trigger.querySelector<SVGGElement>('[data-uses-morph-rings]')
      const signal = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-uses-morph-signal]'))

      morphRoot?.setAttribute('data-active', 'false')
      morphRoot?.setAttribute('data-progress', '0')
      if (morphRoot) gsap.set(morphRoot, { autoAlpha: 0, y: 24, scale: 0.965 })
      gsap.set([labels, mesh, rings], { autoAlpha: 0 })

      signal.forEach((path) => {
        const len = path.getTotalLength()
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len })
      })
    }
  }

  function graphIn(scene: SceneDef) {
    if (scene.trigger !== '#pin-research') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const supportMesh = trigger.querySelector<HTMLElement>('[data-research-support-mesh]')
    const graphRoot = trigger.querySelector<HTMLElement>('[data-research-graph-root]')
    const grid = trigger.querySelector<SVGGElement>('[data-research-graph-grid]')
    const axis = trigger.querySelector<SVGGElement>('[data-research-graph-axis]')
    const annotation = trigger.querySelector<SVGGElement>('[data-research-graph-annotation]')
    const highlight = trigger.querySelector<SVGRectElement>('[data-research-graph-highlight]')
    const cognitionPath = trigger.querySelector<SVGPathElement>('[data-research-graph-cognition]')
    const stressPath = trigger.querySelector<SVGPathElement>('[data-research-graph-stress]')
    const scanLine = trigger.querySelector<SVGLineElement>('[data-research-graph-scanline]')
    const marker = trigger.querySelector<SVGGElement>('[data-research-graph-marker]')
    const tooltip = trigger.querySelector<SVGGElement>('[data-research-graph-tooltip]')

    if (!graphRoot || !cognitionPath || !stressPath) return

    graphRoot.setAttribute('data-active', 'false')

    const tl = gsap.timeline()
    tl.to(supportMesh, {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: GRAPH_DURATION * 0.78,
      ease: 'power2.out',
    })
      .to(graphRoot, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: GRAPH_DURATION,
        ease: 'power2.out',
      }, '-=0.2')
      .to(grid, { autoAlpha: 1, duration: 0.28, ease: 'power1.out' }, '-=0.28')
      .to(axis, { autoAlpha: 1, duration: 0.25, ease: 'power1.out' }, '-=0.16')
      .to(cognitionPath, { strokeDashoffset: 0, duration: 0.62, ease: 'power2.out' }, '-=0.05')
      .to(stressPath, { strokeDashoffset: 0, duration: 0.5, ease: 'power2.out' }, '-=0.42')
      .to(highlight, { autoAlpha: 1, duration: 0.24, ease: 'power1.out' }, '-=0.3')
      .to(annotation, { autoAlpha: 1, duration: 0.22, ease: 'power1.out' }, '-=0.08')
      .set([scanLine, marker, tooltip], { autoAlpha: 0 })
      .add(() => graphRoot.setAttribute('data-active', 'true'))

    return tl
  }

  function graphOut(scene: SceneDef) {
    if (scene.trigger !== '#pin-research') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const supportMesh = trigger.querySelector<HTMLElement>('[data-research-support-mesh]')
    const graphRoot = trigger.querySelector<HTMLElement>('[data-research-graph-root]')
    const grid = trigger.querySelector<SVGGElement>('[data-research-graph-grid]')
    const axis = trigger.querySelector<SVGGElement>('[data-research-graph-axis]')
    const annotation = trigger.querySelector<SVGGElement>('[data-research-graph-annotation]')
    const highlight = trigger.querySelector<SVGRectElement>('[data-research-graph-highlight]')
    const cognitionPath = trigger.querySelector<SVGPathElement>('[data-research-graph-cognition]')
    const stressPath = trigger.querySelector<SVGPathElement>('[data-research-graph-stress]')
    const scanLine = trigger.querySelector<SVGLineElement>('[data-research-graph-scanline]')
    const marker = trigger.querySelector<SVGGElement>('[data-research-graph-marker]')
    const tooltip = trigger.querySelector<SVGGElement>('[data-research-graph-tooltip]')

    if (!graphRoot || !cognitionPath || !stressPath) return

    const cognitionLen = cognitionPath.getTotalLength()
    const stressLen = stressPath.getTotalLength()
    graphRoot.setAttribute('data-active', 'false')

    const tl = gsap.timeline()
    tl.to([scanLine, tooltip], { autoAlpha: 0, duration: 0.12, ease: 'power1.out' })
      .to(annotation, { autoAlpha: 0, duration: 0.12, ease: 'power1.out' }, '<')
      .to(highlight, { autoAlpha: 0, duration: 0.15, ease: 'power1.out' }, '<')
      .to(stressPath, { strokeDashoffset: stressLen, duration: 0.3, ease: 'power2.in' }, '<')
      .to(cognitionPath, { strokeDashoffset: cognitionLen, duration: 0.34, ease: 'power2.in' }, '-=0.22')
      .to(axis, { autoAlpha: 0, duration: 0.16, ease: 'power1.in' }, '-=0.22')
      .to(grid, { autoAlpha: 0, duration: 0.16, ease: 'power1.in' }, '-=0.12')
      .to(graphRoot, { autoAlpha: 0, y: 20, scale: 0.97, duration: 0.3, ease: 'power2.in' }, '-=0.16')
      .to(supportMesh, { autoAlpha: 0, y: 8, scale: 0.985, duration: 0.24, ease: 'power2.in' }, '<')
      .set(marker, { autoAlpha: 0 })

    return tl
  }

  function signalIn(scene: SceneDef) {
    if (scene.trigger !== '#pin-about') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const bioPlate = trigger.querySelector<HTMLElement>('[data-about-bio-plate]')
    const signalRoot = trigger.querySelector<HTMLElement>('[data-about-signal-root]')
    const waveLayer = trigger.querySelector<SVGGElement>('[data-about-signal-wave-layer]')
    const rings = trigger.querySelector<SVGGElement>('[data-about-signal-rings]')
    const labels = trigger.querySelector<SVGGElement>('[data-about-signal-labels]')
    const coherent = trigger.querySelector<SVGPathElement>('[data-about-signal-coherent]')
    const convergedLabel = trigger.querySelector<SVGGElement>('[data-about-signal-converged-label]')
    const pointer = trigger.querySelector<SVGGElement>('[data-about-signal-pointer]')
    const waves = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-about-wave]'))

    if (!signalRoot || !coherent) return

    signalRoot.setAttribute('data-active', 'false')
    const progressRef = { v: 0 }

    const tl = gsap.timeline()
    tl.to(bioPlate, {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      duration: SIGNAL_DURATION * 0.82,
      ease: 'power2.out',
    })
      .to(signalRoot, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: SIGNAL_DURATION,
        ease: 'power2.out',
      }, '-=0.24')
      .to(rings, { autoAlpha: 1, duration: 0.34, ease: 'power1.out' }, '-=0.3')
      .to(waveLayer, { autoAlpha: 1, duration: 0.34, ease: 'power1.out' }, '-=0.25')
      .to(waves, { strokeDashoffset: 0, duration: 0.64, stagger: 0.03, ease: 'power2.out' }, '-=0.14')
      .to(labels, { autoAlpha: 1, duration: 0.28, ease: 'power1.out' }, '-=0.44')
      .to(progressRef, {
        v: 1,
        duration: 0.95,
        ease: 'power2.inOut',
        onUpdate: () => signalRoot.setAttribute('data-progress', progressRef.v.toFixed(3)),
      }, '-=0.42')
      .to(coherent, { autoAlpha: 1, strokeDashoffset: 0, duration: 0.42, ease: 'power2.out' }, '-=0.58')
      .to(convergedLabel, { autoAlpha: 1, duration: 0.35, ease: 'power1.out' }, '-=0.25')
      .set(pointer, { autoAlpha: 0 })
      .add(() => signalRoot.setAttribute('data-active', 'true'))

    return tl
  }

  function signalOut(scene: SceneDef) {
    if (scene.trigger !== '#pin-about') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const bioPlate = trigger.querySelector<HTMLElement>('[data-about-bio-plate]')
    const signalRoot = trigger.querySelector<HTMLElement>('[data-about-signal-root]')
    const waveLayer = trigger.querySelector<SVGGElement>('[data-about-signal-wave-layer]')
    const rings = trigger.querySelector<SVGGElement>('[data-about-signal-rings]')
    const labels = trigger.querySelector<SVGGElement>('[data-about-signal-labels]')
    const coherent = trigger.querySelector<SVGPathElement>('[data-about-signal-coherent]')
    const convergedLabel = trigger.querySelector<SVGGElement>('[data-about-signal-converged-label]')
    const pointer = trigger.querySelector<SVGGElement>('[data-about-signal-pointer]')
    const waves = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-about-wave]'))

    if (!signalRoot || !coherent) return

    signalRoot.setAttribute('data-active', 'false')
    const coherentLen = coherent.getTotalLength()
    const progressRef = { v: Number.parseFloat(signalRoot.dataset.progress ?? '1') || 1 }

    const tl = gsap.timeline()
    tl.to([pointer, convergedLabel], { autoAlpha: 0, duration: 0.14, ease: 'power1.out' })
      .to(coherent, { autoAlpha: 0, strokeDashoffset: coherentLen, duration: 0.24, ease: 'power2.in' }, '<')
      .to(progressRef, {
        v: 0,
        duration: 0.45,
        ease: 'power2.inOut',
        onUpdate: () => signalRoot.setAttribute('data-progress', progressRef.v.toFixed(3)),
      }, '<')
      .to(labels, { autoAlpha: 0, duration: 0.2, ease: 'power1.in' }, '-=0.26')
      .to(waves, {
        strokeDashoffset: (i, target) => (target as SVGPathElement).getTotalLength(),
        duration: 0.32,
        stagger: 0.02,
        ease: 'power2.in',
      }, '-=0.24')
      .to([waveLayer, rings], { autoAlpha: 0, duration: 0.2, ease: 'power1.in' }, '-=0.2')
      .to(signalRoot, { autoAlpha: 0, y: 24, scale: 0.97, duration: 0.3, ease: 'power2.in' }, '-=0.1')
      .to(bioPlate, { autoAlpha: 0, y: 10, scale: 0.985, filter: 'blur(7px)', duration: 0.28, ease: 'power2.in' }, '<')

    return tl
  }

  function stressIn(scene: SceneDef) {
    if (scene.trigger !== '#pin-services') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const supportGrid = trigger.querySelector<HTMLElement>('[data-services-support-grid]')
    const stressRoot = trigger.querySelector<HTMLElement>('[data-services-stress-root]')
    const readout = trigger.querySelector<HTMLElement>('[data-services-stress-readout]')
    const grid = trigger.querySelector<SVGGElement>('[data-services-stress-grid]')
    const particles = trigger.querySelector<SVGGElement>('[data-services-stress-particles]')
    const waveMain = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-services-stress-wave-main]'))
    const waveSecondary = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-services-stress-wave-secondary]'))
    const pointer = trigger.querySelector<SVGGElement>('[data-services-stress-pointer]')

    if (!stressRoot) return

    stressRoot.setAttribute('data-active', 'false')
    const progressRef = { v: 0 }

    const tl = gsap.timeline()
    tl.to(supportGrid, {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: STRESS_DURATION * 0.78,
      ease: 'power2.out',
    })
      .to(stressRoot, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
        duration: STRESS_DURATION,
        ease: 'power2.out',
      }, '-=0.2')
      .to(readout, { autoAlpha: 1, duration: 0.32, ease: 'power1.out' }, '-=0.32')
      .to(grid, { autoAlpha: 1, duration: 0.26, ease: 'power1.out' }, '-=0.24')
      .to(waveSecondary, { strokeDashoffset: 0, duration: 0.58, stagger: 0.02, ease: 'power2.out' }, '-=0.08')
      .to(waveMain, { strokeDashoffset: 0, duration: 0.62, stagger: 0.02, ease: 'power2.out' }, '-=0.5')
      .to(progressRef, {
        v: 1,
        duration: 0.9,
        ease: 'power2.inOut',
        onUpdate: () => stressRoot.setAttribute('data-progress', progressRef.v.toFixed(3)),
      }, '-=0.48')
      .to(particles, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, '-=0.7')
      .set(pointer, { autoAlpha: 0 })
      .add(() => stressRoot.setAttribute('data-active', 'true'))

    return tl
  }

  function stressOut(scene: SceneDef) {
    if (scene.trigger !== '#pin-services') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const supportGrid = trigger.querySelector<HTMLElement>('[data-services-support-grid]')
    const stressRoot = trigger.querySelector<HTMLElement>('[data-services-stress-root]')
    const readout = trigger.querySelector<HTMLElement>('[data-services-stress-readout]')
    const grid = trigger.querySelector<SVGGElement>('[data-services-stress-grid]')
    const particles = trigger.querySelector<SVGGElement>('[data-services-stress-particles]')
    const waveMain = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-services-stress-wave-main]'))
    const waveSecondary = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-services-stress-wave-secondary]'))
    const pointer = trigger.querySelector<SVGGElement>('[data-services-stress-pointer]')

    if (!stressRoot) return

    stressRoot.setAttribute('data-active', 'false')
    const progressRef = { v: Number.parseFloat(stressRoot.dataset.progress ?? '1') || 1 }

    const tl = gsap.timeline()
    tl.to(pointer, { autoAlpha: 0, duration: 0.12, ease: 'power1.out' })
      .to(progressRef, {
        v: 0,
        duration: 0.42,
        ease: 'power2.inOut',
        onUpdate: () => stressRoot.setAttribute('data-progress', progressRef.v.toFixed(3)),
      }, '<')
      .to(waveMain, {
        strokeDashoffset: (i, target) => (target as SVGPathElement).getTotalLength(),
        duration: 0.32,
        stagger: 0.02,
        ease: 'power2.in',
      }, '-=0.18')
      .to(waveSecondary, {
        strokeDashoffset: (i, target) => (target as SVGPathElement).getTotalLength(),
        duration: 0.28,
        stagger: 0.02,
        ease: 'power2.in',
      }, '<')
      .to([particles, grid], { autoAlpha: 0, duration: 0.18, ease: 'power1.in' }, '-=0.22')
      .to(readout, { autoAlpha: 0, duration: 0.16, ease: 'power1.in' }, '<')
      .to(stressRoot, { autoAlpha: 0, y: 20, scale: 0.97, duration: 0.28, ease: 'power2.in' }, '-=0.1')
      .to(supportGrid, { autoAlpha: 0, y: 8, scale: 0.985, duration: 0.24, ease: 'power2.in' }, '<')

    return tl
  }

  function usesIn(scene: SceneDef) {
    if (scene.trigger !== '#pin-uses') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const morphRoot = trigger.querySelector<HTMLElement>('[data-uses-morph-root]')
    const labels = trigger.querySelector<HTMLElement>('[data-uses-morph-labels]')
    const mesh = trigger.querySelector<SVGGElement>('[data-uses-morph-mesh]')
    const rings = trigger.querySelector<SVGGElement>('[data-uses-morph-rings]')
    const signal = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-uses-morph-signal]'))

    if (!morphRoot) return

    morphRoot.setAttribute('data-active', 'false')
    const progressRef = { v: 0 }

    const tl = gsap.timeline()
    tl.to(morphRoot, {
      autoAlpha: 1,
      y: 0,
      scale: 1,
      duration: USES_DURATION,
      ease: 'power2.out',
    })
      .to(mesh, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, '-=0.28')
      .to(labels, { autoAlpha: 1, duration: 0.28, ease: 'power1.out' }, '-=0.2')
      .to(signal, { strokeDashoffset: 0, duration: 0.62, stagger: 0.03, ease: 'power2.out' }, '-=0.08')
      .to(progressRef, {
        v: 1,
        duration: 0.92,
        ease: 'power2.inOut',
        onUpdate: () => morphRoot.setAttribute('data-progress', progressRef.v.toFixed(3)),
      }, '-=0.48')
      .to(rings, { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, '-=0.5')
      .add(() => morphRoot.setAttribute('data-active', 'true'))

    return tl
  }

  function usesOut(scene: SceneDef) {
    if (scene.trigger !== '#pin-uses') return
    const trigger = document.querySelector(scene.trigger)
    if (!trigger) return

    const morphRoot = trigger.querySelector<HTMLElement>('[data-uses-morph-root]')
    const labels = trigger.querySelector<HTMLElement>('[data-uses-morph-labels]')
    const mesh = trigger.querySelector<SVGGElement>('[data-uses-morph-mesh]')
    const rings = trigger.querySelector<SVGGElement>('[data-uses-morph-rings]')
    const signal = Array.from(trigger.querySelectorAll<SVGPathElement>('[data-uses-morph-signal]'))

    if (!morphRoot) return

    morphRoot.setAttribute('data-active', 'false')
    const progressRef = { v: Number.parseFloat(morphRoot.dataset.progress ?? '1') || 1 }

    const tl = gsap.timeline()
    tl.to(rings, { autoAlpha: 0, duration: 0.16, ease: 'power1.out' })
      .to(progressRef, {
        v: 0,
        duration: 0.42,
        ease: 'power2.inOut',
        onUpdate: () => morphRoot.setAttribute('data-progress', progressRef.v.toFixed(3)),
      }, '<')
      .to(signal, {
        strokeDashoffset: (i, target) => (target as SVGPathElement).getTotalLength(),
        duration: 0.3,
        stagger: 0.02,
        ease: 'power2.in',
      }, '-=0.2')
      .to([labels, mesh], { autoAlpha: 0, duration: 0.18, ease: 'power1.in' }, '-=0.2')
      .to(morphRoot, { autoAlpha: 0, y: 20, scale: 0.97, duration: 0.26, ease: 'power2.in' }, '-=0.1')

    return tl
  }

  function visualIn(scene: SceneDef) {
    if (scene.trigger === '#pin-research') return graphIn(scene)
    if (scene.trigger === '#pin-about') return signalIn(scene)
    if (scene.trigger === '#pin-services') return stressIn(scene)
    if (scene.trigger === '#pin-uses') return usesIn(scene)
    return undefined
  }

  function visualOut(scene: SceneDef) {
    if (scene.trigger === '#pin-research') return graphOut(scene)
    if (scene.trigger === '#pin-about') return signalOut(scene)
    if (scene.trigger === '#pin-services') return stressOut(scene)
    if (scene.trigger === '#pin-uses') return usesOut(scene)
    return undefined
  }

  // ─── Helper: animate text in ────────────────────────────────────────────
  function textIn(scene: SceneDef) {
    const { words, support } = getSceneTextNodes(scene)
    if (!words.length && !support.length) return

    const allTargets = [...words, ...support]
    if (allTargets.length) gsap.killTweensOf(allTargets)
    gsap.set(words, { y: '0%', opacity: 1, filter: 'blur(0px)' })
    gsap.set(support, { y: 0, opacity: 1, filter: 'blur(0px)' })

    const tl = gsap.timeline()
    if (words.length) tl.to(words, {
      y: '0%', x: 0, opacity: 1, filter: 'blur(0px)',
      duration: SECTION_TEXT_DURATION, stagger: { each: SECTION_TEXT_STAGGER, from: 'start' }, ease: 'power2.out',
    })
    if (support.length) tl.to(support, { opacity: 1, y: 0, duration: 0.32, stagger: SECTION_TEXT_STAGGER, ease: 'power2.out' }, '-=0.15')
    return tl
  }

  // ─── Helper: animate text out ─────────────────────────────────────────────
  function textOut(scene: SceneDef) {
    const { words, support } = getSceneTextNodes(scene)
    if (!words.length && !support.length) return

    const allTargets = [...words, ...support]
    if (allTargets.length) gsap.killTweensOf(allTargets)
    gsap.set(words, { y: '110%', opacity: 0, filter: 'blur(8px)' })
    gsap.set(support, { opacity: 0, y: 18, filter: 'blur(4px)' })

    const tl = gsap.timeline()
    if (support.length) tl.to(support, { opacity: 0, y: -14, duration: 0.24, stagger: SECTION_TEXT_STAGGER, ease: 'power2.in' })
    if (words.length) tl.to(words, { y: '-110%', x: 0, opacity: 0, duration: 0.28, stagger: { each: SECTION_TEXT_STAGGER, from: 'start' }, ease: 'power2.in' }, '-=0.12')
    return tl
  }

  // ─── Helper: transition 3D scene ─────────────────────────────────────────
  function sceneIn(scene: SceneDef) {
    isDarkRef.current = scene.dark
    const targetBg = scene.dark ? { r: 8, g: 10, b: 18 } : { r: 245, g: 245, b: 240 }
    gsap.to(bg, { ...targetBg, duration: CAM_DURATION * 0.6, ease: 'power2.inOut', onUpdate: syncBg })
    gsap.to(state.cameraProxy, { ...scene.cam, duration: CAM_DURATION, ease: 'power3.inOut' })
    gsap.to(state, { particleSpeed: scene.particleSpeed, particleOrbitRadiusMax: 999, duration: CAM_DURATION * 2, ease: 'power2.inOut' })
    if (scene.orbitR > 0) {
      gsap.to(avoid, { x: scene.orbitX, y: scene.orbitY, z: 0, r: scene.orbitR, active: 1, duration: CAM_DURATION * 1.5, ease: 'power2.inOut' })
    } else {
      gsap.to(avoid, { active: 0, duration: 0.8 })
    }
  }

  // ─── HERO (no pin — just plays on load) ────────────────────────────────────
  ScrollTrigger.create({
    trigger: '#pin-hero-research',
    start: 'top top',
    onLeave: () => {
      gsap.to(state, { humanOpacity: 0, particleOrbitRadiusMax: 999, duration: 0.6, ease: 'power2.in' })
      gsap.to(bg, { r: 8, g: 10, b: 18, duration: 0.8, ease: 'power2.in', onUpdate: syncBg })
      isDarkRef.current = true
    },
    onEnterBack: () => {
      gsap.to(state, { humanOpacity: 1, particleOrbitRadiusMax: 1.4, duration: 0.8, ease: 'power2.out' })
      gsap.to(bg, { r: 245, g: 245, b: 240, duration: 0.8, ease: 'power2.out', onUpdate: syncBg })
      gsap.to(avoid, { x: headPos.x, y: headPos.y, z: -1.5, r: 1.5, active: 1, duration: 0.6, ease: 'power2.out' })
      isDarkRef.current = false
    },
  })

  // ─── Each dark section: pin for 100vh, animate 3D in on enter, text after cam ─
  // Keep per-scene timers accessible for goToScene
  const sceneTimers = new Map<SceneDef, {
    textOutTl: gsap.core.Timeline | undefined
    textInTimer: ReturnType<typeof gsap.delayedCall> | undefined
    graphOutTl: gsap.core.Timeline | undefined
    graphInTimer: ReturnType<typeof gsap.delayedCall> | undefined
  }>()

  let refreshFrame = 0
  const scheduleRefresh = () => {
    cancelAnimationFrame(refreshFrame)
    refreshFrame = requestAnimationFrame(() => {
      ScrollTrigger.refresh()
    })
  }

  window.addEventListener('resize', scheduleRefresh)
  window.addEventListener('orientationchange', scheduleRefresh)

  SCENES.forEach((scene) => {
    prepSection(scene)
    const timers = {
      textOutTl: undefined as gsap.core.Timeline | undefined,
      textInTimer: undefined as ReturnType<typeof gsap.delayedCall> | undefined,
      graphOutTl: undefined as gsap.core.Timeline | undefined,
      graphInTimer: undefined as ReturnType<typeof gsap.delayedCall> | undefined,
    }
    sceneTimers.set(scene, timers)

    ScrollTrigger.create({
      trigger: scene.trigger,
      start: 'top top',
      end: 'bottom top',
      pin: true,
      onEnter: () => {
        timers.textOutTl?.kill()
        timers.textInTimer?.kill()
        timers.graphOutTl?.kill()
        timers.graphInTimer?.kill()
        sceneIn(scene)
        timers.textInTimer = gsap.delayedCall(CAM_DURATION, () => textIn(scene))
        timers.graphInTimer = gsap.delayedCall(CAM_DURATION * 0.7, () => {
          timers.graphOutTl?.kill()
          timers.graphOutTl = visualIn(scene)
        })
      },
      onLeave: () => {
        timers.textInTimer?.kill()
        timers.graphInTimer?.kill()
        timers.graphOutTl?.kill()
        timers.textOutTl = textOut(scene) ?? undefined
        timers.graphOutTl = visualOut(scene)
      },
      onEnterBack: () => {
        timers.textOutTl?.kill()
        timers.textInTimer?.kill()
        timers.graphOutTl?.kill()
        timers.graphInTimer?.kill()
        sceneIn(scene)
        timers.textInTimer = gsap.delayedCall(CAM_DURATION, () => textIn(scene))
        timers.graphInTimer = gsap.delayedCall(CAM_DURATION * 0.7, () => {
          timers.graphOutTl?.kill()
          timers.graphOutTl = visualIn(scene)
        })
      },
      onLeaveBack: () => {
        timers.textInTimer?.kill()
        timers.graphInTimer?.kill()
        timers.graphOutTl?.kill()
        timers.textOutTl = textOut(scene) ?? undefined
        timers.graphOutTl = visualOut(scene)
      },
    })
  })

  // Exposed for direct nav jumps — bypasses scroll event unreliability
  function goToScene(sceneIndex: number) {
    // Kill all pending text timers first
    sceneTimers.forEach((t) => {
      t.textOutTl?.kill()
      t.textInTimer?.kill()
      t.graphOutTl?.kill()
      t.graphInTimer?.kill()
    })
    // Reset all section text to hidden
    SCENES.forEach((s) => {
      setSectionTextState(s, true)
    })
    const scene = SCENES[sceneIndex]
    if (!scene) return
    sceneIn(scene)
    const timers = sceneTimers.get(scene)!
    timers.textInTimer = gsap.delayedCall(CAM_DURATION, () => textIn(scene))
    timers.graphInTimer = gsap.delayedCall(CAM_DURATION * 0.7, () => {
      timers.graphOutTl?.kill()
      timers.graphOutTl = visualIn(scene)
    })
  }

  return {
    cleanup: () => {
      cancelAnimationFrame(refreshFrame)
      window.removeEventListener('resize', scheduleRefresh)
      window.removeEventListener('orientationchange', scheduleRefresh)
    },
    goToScene,
  }
}
