import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './SignalConvergence.module.css'

type SignalSpec = {
  label: string
  color: string
  baseY: number
  baseAmp: number
  baseFreq: number
  phase: number
}

const WIDTH = 520
const HEIGHT = 320
const CENTER_Y = 164

const SIGNALS: SignalSpec[] = [
  { label: 'BIOLOGY', color: '#88d6ff', baseY: 92, baseAmp: 18, baseFreq: 1.8, phase: 0.2 },
  { label: 'EXPERIENCE', color: '#7fa2ff', baseY: 164, baseAmp: 23, baseFreq: 2.8, phase: 1.1 },
  { label: 'SIGNAL', color: '#5ee9ff', baseY: 236, baseAmp: 14, baseFreq: 4.2, phase: 2.3 },
]

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function makeWavePath(spec: SignalSpec, progress: number, scanX: number | null) {
  const points = 160
  const freq = mix(spec.baseFreq, 3.1, progress)
  const amp = mix(spec.baseAmp, 16, progress)
  const yBase = mix(spec.baseY, CENTER_Y, progress)
  const irregular = mix(0.32, 0.08, progress)

  let d = ''
  for (let i = 0; i <= points; i += 1) {
    const t = i / points
    const x = 22 + t * (WIDTH - 44)

    const p1 = Math.sin(t * Math.PI * freq + spec.phase)
    const p2 = Math.sin(t * Math.PI * (freq * 0.48 + 0.9) + spec.phase * 0.7)
    const p3 = Math.cos(t * Math.PI * (freq * 0.8 + 1.1) + spec.phase * 0.55)

    const bump = scanX == null
      ? 0
      : Math.exp(-Math.pow((x - scanX) / 45, 2)) * (1 - progress * 0.15)

    const y = yBase + amp * (p1 * (1 - irregular) + p2 * irregular * 0.8 + p3 * irregular * 0.4) + bump * 7
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)} `
  }

  return d.trim()
}

function pointOnWave(spec: SignalSpec, progress: number, x: number) {
  const t = clamp((x - 22) / (WIDTH - 44), 0, 1)
  const freq = mix(spec.baseFreq, 3.1, progress)
  const amp = mix(spec.baseAmp, 16, progress)
  const yBase = mix(spec.baseY, CENTER_Y, progress)
  const irregular = mix(0.32, 0.08, progress)

  const p1 = Math.sin(t * Math.PI * freq + spec.phase)
  const p2 = Math.sin(t * Math.PI * (freq * 0.48 + 0.9) + spec.phase * 0.7)
  const p3 = Math.cos(t * Math.PI * (freq * 0.8 + 1.1) + spec.phase * 0.55)

  return yBase + amp * (p1 * (1 - irregular) + p2 * irregular * 0.8 + p3 * irregular * 0.4)
}

export function SignalConvergence() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const svgRef = useRef<SVGSVGElement | null>(null)

  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(false)
  const [scanX, setScanX] = useState<number | null>(null)
  const [containerWidth, setContainerWidth] = useState(WIDTH)

  const paths = useMemo(
    () => SIGNALS.map((spec) => makeWavePath(spec, progress, active ? scanX : null)),
    [progress, scanX, active],
  )

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const syncFromData = () => {
      const p = Number.parseFloat(el.dataset.progress ?? '0')
      setProgress(clamp(Number.isFinite(p) ? p : 0, 0, 1))
      setActive(el.dataset.active === 'true')
      if (el.dataset.active !== 'true') {
        setScanX(null)
      }
    }

    syncFromData()

    const observer = new MutationObserver(syncFromData)
    observer.observe(el, {
      attributes: true,
      attributeFilter: ['data-progress', 'data-active'],
    })

    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (!entry) return
      setContainerWidth(entry.contentRect.width)
    })

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleMove = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!active) return

    const rect = event.currentTarget.getBoundingClientRect()
    const localX = ((event.clientX - rect.left) / rect.width) * WIDTH
    setScanX(clamp(localX, 22, WIDTH - 22))
  }

  const handleLeave = () => setScanX(null)

  const indicatorY = scanX == null
    ? null
    : pointOnWave(SIGNALS[1], progress, scanX)

  return (
    <div
      ref={rootRef}
      className={styles.root}
      style={{
        '--signal-stroke': containerWidth < 420 ? '1.35' : '1.55',
      } as React.CSSProperties}
      data-about-signal-root
      data-active="false"
      data-progress="0"
      aria-label="Signal convergence visualization"
    >
      <div className={styles.metaRow}>
        <span className={styles.metaTitle}>Layer convergence</span>
        <span className={styles.metaState}>{progress > 0.84 ? 'CONVERGED SIGNAL' : 'BIOLOGY / EXPERIENCE / SIGNAL'}</span>
      </div>

      <svg
        ref={svgRef}
        className={styles.svg}
        data-about-signal-svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        <defs>
          <filter id="signalGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.4" result="blurred" />
            <feMerge>
              <feMergeNode in="blurred" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="convergedStroke" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6ab7ff" />
            <stop offset="100%" stopColor="#8cf5ff" />
          </linearGradient>
        </defs>

        <g className={styles.backgroundRings} data-about-signal-rings>
          <circle cx="260" cy="160" r="54" />
          <circle cx="260" cy="160" r="88" />
          <circle cx="260" cy="160" r="124" />
        </g>

        <g className={styles.waves} data-about-signal-wave-layer>
          {SIGNALS.map((spec, index) => (
            <g key={spec.label}>
              <path
                d={paths[index]}
                className={styles.waveGlow}
                style={{ color: spec.color } as React.CSSProperties}
                filter="url(#signalGlow)"
                data-about-wave
              />
              <path
                d={paths[index]}
                className={styles.wave}
                style={{ color: spec.color } as React.CSSProperties}
                data-about-wave
              />
            </g>
          ))}
        </g>

        <path
          d={paths[1]}
          className={styles.coherentWave}
          data-about-signal-coherent
          stroke="url(#convergedStroke)"
        />

        <g className={styles.labels} data-about-signal-labels>
          <text x="28" y="84">BIOLOGY</text>
          <text x="28" y="156">EXPERIENCE</text>
          <text x="28" y="228">SIGNAL</text>
        </g>

        <g className={styles.convergedLabel} data-about-signal-converged-label>
          <text x="338" y="162">CONVERGED SIGNAL</text>
        </g>

        <g
          className={styles.pointerLayer}
          data-about-signal-pointer
          style={{ opacity: active && scanX != null ? 1 : 0 }}
        >
          <line
            x1={scanX ?? 260}
            x2={scanX ?? 260}
            y1="42"
            y2="278"
            className={styles.scanLine}
          />
          {scanX != null && indicatorY != null && (
            <>
              <circle cx={scanX} cy={indicatorY} r="7.2" className={styles.indicatorHalo} />
              <circle cx={scanX} cy={indicatorY} r="3.3" className={styles.indicatorDot} />
            </>
          )}
        </g>
      </svg>
    </div>
  )
}
