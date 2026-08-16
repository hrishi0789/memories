import { useEffect, useMemo, useRef, useState } from 'react'
import textureSrc from '@/assets/visuals/neuroscience/uses-microtexture.svg'
import styles from './UsesSignalMorph.module.css'

const WIDTH = 520
const HEIGHT = 330
const PAD = 34

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function buildSignalPath(progress: number) {
  const points = 180
  const drift = 1 - progress * 0.76
  const centerY = HEIGHT * 0.52

  let d = ''
  for (let i = 0; i <= points; i += 1) {
    const t = i / points
    const x = PAD + t * (WIDTH - PAD * 2)

    const baseWave = Math.sin(t * Math.PI * (4.8 + progress * 3.5))
    const harmonic = Math.sin(t * Math.PI * (11.4 + progress * 2.7) + 0.8)
    const subWave = Math.cos(t * Math.PI * (2.4 + progress * 1.6) + 1.1)
    const noise = Math.sin(t * Math.PI * 34.6 + 2.7) * (0.9 + drift * 1.8)

    const bandFocus = Math.exp(-Math.pow((t - 0.52) / 0.18, 2)) * (10 + progress * 18)
    const amplitude = 18 + (1 - progress) * 22 + progress * 9
    const y = centerY
      + baseWave * amplitude * (0.8 + progress * 0.35)
      + harmonic * amplitude * (0.35 + (1 - progress) * 0.65)
      + subWave * amplitude * 0.28
      + noise * (5 + (1 - progress) * 18)
      + bandFocus * (0.6 - progress * 0.3)

    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)} `
  }

  return d.trim()
}

function buildInsightPath(progress: number) {
  const centerY = HEIGHT * 0.52
  const points = 80
  let d = ''

  for (let i = 0; i <= points; i += 1) {
    const t = i / points
    const x = PAD + t * (WIDTH - PAD * 2)
    const drift = Math.sin(t * Math.PI * 2.2 + 0.4) * 8
    const focus = Math.exp(-Math.pow((t - 0.5) / 0.2, 2)) * 12
    const y = centerY + drift * (0.35 + progress) + focus * (0.3 + progress * 0.7)
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)} `
  }

  return d.trim()
}

export function UsesSignalMorph() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [progress, setProgress] = useState(0)
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.45, active: false })

  const signalPath = useMemo(() => buildSignalPath(progress), [progress])
  const insightPath = useMemo(() => buildInsightPath(progress), [progress])
  const patternOpacity = clamp(progress * 1.4, 0, 1)
  const insightOpacity = clamp((progress - 0.52) / 0.48, 0, 1)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const sync = () => {
      const p = Number.parseFloat(el.dataset.progress ?? '0')
      setProgress(clamp(Number.isFinite(p) ? p : 0, 0, 1))
    }

    sync()
    const observer = new MutationObserver(sync)
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['data-progress'],
    })

    const handlePointerMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect()
      const x = clamp((event.clientX - rect.left) / rect.width, 0, 1)
      const y = clamp((event.clientY - rect.top) / rect.height, 0, 1)
      setPointer({ x, y, active: true })
      el.dataset.active = 'true'
    }

    const handlePointerLeave = () => {
      setPointer((current) => ({ ...current, active: false }))
      el.dataset.active = 'false'
    }

    el.addEventListener('pointermove', handlePointerMove)
    el.addEventListener('pointerleave', handlePointerLeave)

    return () => {
      observer.disconnect()
      el.removeEventListener('pointermove', handlePointerMove)
      el.removeEventListener('pointerleave', handlePointerLeave)
    }
  }, [])

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-uses-morph-root
      data-progress="0"
      data-active="false"
      aria-label="Signal transformation visualization"
    >
      <img src={textureSrc} alt="" className={styles.texture} loading="lazy" />

      <div className={styles.phaseLabels} data-uses-morph-labels>
        <span className={styles.raw} style={{ opacity: 1 - progress * 0.8 }}>RAW SIGNAL</span>
        <span className={styles.pattern} style={{ opacity: patternOpacity }}>PATTERN</span>
        <span className={styles.insight} style={{ opacity: insightOpacity }}>INSIGHT</span>
      </div>

      <svg className={styles.svg} data-uses-morph-svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <defs>
          <linearGradient id="uses-flow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#8be2ff" />
            <stop offset="54%" stopColor="#7eb8ff" />
            <stop offset="100%" stopColor="#8f9aff" />
          </linearGradient>
          <linearGradient id="uses-pattern" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9fe9ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#90b7ff" stopOpacity="0.82" />
          </linearGradient>
        </defs>

        <g className={styles.mesh} data-uses-morph-mesh>
          <path d="M88 236L148 188L218 212L294 170L358 188L430 150" />
          <path d="M90 162L158 126L222 150L294 112L382 128L438 86" />
          <path d="M104 282L178 240L254 268L324 220L390 246L456 202" />
        </g>

        <path className={styles.patternGlow} d={insightPath} style={{ opacity: 0.18 + patternOpacity * 0.72 }} data-uses-morph-signal />
        <path className={styles.patternLine} d={insightPath} style={{ opacity: patternOpacity }} data-uses-morph-signal />

        <path className={styles.mainSignalGlow} d={signalPath} data-uses-morph-signal />
        <path className={styles.mainSignal} d={signalPath} data-uses-morph-signal />

        <g className={styles.rings} data-uses-morph-rings style={{ opacity: 0.2 + patternOpacity * 0.8 }}>
          <circle cx="404" cy="172" r="20" />
          <circle cx="404" cy="172" r="38" />
          <circle cx="404" cy="172" r="58" />
        </g>

        <line
          className={styles.scanline}
          x1={pointer.x * WIDTH}
          x2={pointer.x * WIDTH}
          y1={0}
          y2={HEIGHT}
          style={{ opacity: pointer.active ? 1 : 0 }}
        />

        <circle
          className={styles.scanMarker}
          cx={pointer.x * WIDTH}
          cy={pointer.y * HEIGHT}
          r={pointer.active ? 7 : 0}
          style={{ opacity: pointer.active ? 1 : 0 }}
        />

        <g className={styles.pointerReadout} style={{ opacity: pointer.active ? 1 : 0 }}>
          <rect x={pointer.x * WIDTH + 12} y={pointer.y * HEIGHT - 52} width="118" height="34" rx="8" />
          <text x={pointer.x * WIDTH + 20} y={pointer.y * HEIGHT - 29}>{`${(pointer.x * 100).toFixed(0)}%`}</text>
        </g>
      </svg>

      <div className={styles.insightPanel} style={{ opacity: insightOpacity }}>
        <span>COGNITIVE LOAD</span>
        <strong>ELEVATED</strong>
        <span>SIGNAL CONFIDENCE</span>
        <strong>SIMULATED</strong>
      </div>
    </div>
  )
}
