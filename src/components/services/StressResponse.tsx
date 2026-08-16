import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './StressResponse.module.css'

interface StressResponseProps {
  stress: number
}

const WIDTH = 520
const HEIGHT = 320

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function seeded(index: number, scale: number) {
  return (Math.sin(index * 12.9898 + 78.233) * 43758.5453 % 1) * scale
}

function createWavePath(stress: number, progress: number, scanX: number | null) {
  const points = 180
  const baseAmp = 8 + stress * 24
  const baseFreq = 1.6 + stress * 4.8
  const noise = stress * 0.45
  const activity = 0.2 + progress * 0.8

  let d = ''
  for (let i = 0; i <= points; i += 1) {
    const t = i / points
    const x = 20 + t * (WIDTH - 40)
    const p1 = Math.sin(t * Math.PI * baseFreq)
    const p2 = Math.sin(t * Math.PI * (baseFreq * 1.65 + 0.8))
    const p3 = Math.cos(t * Math.PI * (baseFreq * 0.74 + 1.2))

    const localBoost = scanX == null ? 0 : Math.exp(-Math.pow((x - scanX) / 42, 2)) * (2.5 + stress * 5)
    const y =
      HEIGHT * 0.52 +
      baseAmp * activity * p1 +
      baseAmp * noise * 0.35 * p2 +
      baseAmp * noise * 0.22 * p3 +
      localBoost

    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)} `
  }

  return d.trim()
}

function createStressWavePath(stress: number, progress: number) {
  const points = 180
  const baseAmp = 6 + stress * 19
  const baseFreq = 2.2 + stress * 5.6
  const activity = 0.2 + progress * 0.8

  let d = ''
  for (let i = 0; i <= points; i += 1) {
    const t = i / points
    const x = 20 + t * (WIDTH - 40)
    const p1 = Math.sin(t * Math.PI * baseFreq + 0.9)
    const p2 = Math.cos(t * Math.PI * (baseFreq * 1.15 + 0.4))

    const y = HEIGHT * 0.56 + baseAmp * activity * p1 + baseAmp * 0.2 * stress * p2
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)} `
  }

  return d.trim()
}

export function StressResponse({ stress }: StressResponseProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [progress, setProgress] = useState(0)
  const [active, setActive] = useState(false)
  const [scanX, setScanX] = useState<number | null>(null)
  const [pointer, setPointer] = useState<{ x: number; y: number } | null>(null)

  const mainPath = useMemo(() => createWavePath(stress, progress, active ? scanX : null), [stress, progress, scanX, active])
  const stressPath = useMemo(() => createStressWavePath(stress, progress), [stress, progress])

  const particles = useMemo(() => {
    const count = 42
    const density = 0.35 + stress * 0.65
    const activity = 0.25 + progress * 0.75
    const px = pointer?.x ?? WIDTH * 0.6
    const py = pointer?.y ?? HEIGHT * 0.5

    return Array.from({ length: count }, (_, i) => {
      const nx = 24 + (i / (count - 1)) * (WIDTH - 48)
      const baseY = 62 + seeded(i + 3, HEIGHT - 124)
      const wobble = Math.sin((i + 1) * 0.35 + stress * 4.5) * (2 + stress * 9)
      const pull = pointer
        ? Math.exp(-Math.pow((nx - px) / 80, 2) - Math.pow((baseY - py) / 52, 2)) * 9
        : 0

      return {
        x: nx,
        y: clamp(baseY + wobble * activity - pull, 36, HEIGHT - 36),
        r: 0.8 + density * (1.8 + (i % 3) * 0.45),
        o: 0.12 + density * 0.4,
      }
    })
  }, [stress, progress, pointer])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return

    const syncFromData = () => {
      const nextProgress = Number.parseFloat(el.dataset.progress ?? '0')
      setProgress(clamp(Number.isFinite(nextProgress) ? nextProgress : 0, 0, 1))
      const nextActive = el.dataset.active === 'true'
      setActive(nextActive)
      if (!nextActive) {
        setScanX(null)
        setPointer(null)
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

  const onPointerMove = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!active) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = clamp(((event.clientX - rect.left) / rect.width) * WIDTH, 20, WIDTH - 20)
    const y = clamp(((event.clientY - rect.top) / rect.height) * HEIGHT, 20, HEIGHT - 20)
    setScanX(x)
    setPointer({ x, y })
  }

  const onPointerLeave = () => {
    setScanX(null)
    setPointer(null)
  }

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-services-stress-root
      data-active="false"
      data-progress="0"
      aria-label="Stress response visualization"
    >
      <div className={styles.header} data-services-stress-readout>
        <span className={styles.title}>Stress load</span>
        <span className={styles.value}>{Math.round(stress * 100)}%</span>
        <span className={styles.sub}>Simulated response</span>
      </div>

      <svg
        className={styles.svg}
        data-services-stress-svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onMouseMove={onPointerMove}
        onMouseLeave={onPointerLeave}
      >
        <defs>
          <filter id="stressGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g className={styles.grid} data-services-stress-grid>
          <line x1="20" x2="500" y1="84" y2="84" />
          <line x1="20" x2="500" y1="140" y2="140" />
          <line x1="20" x2="500" y1="196" y2="196" />
          <line x1="20" x2="500" y1="252" y2="252" />
        </g>

        <g className={styles.particles} data-services-stress-particles>
          {particles.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="rgba(127, 216, 255, 0.85)" opacity={p.o} />
          ))}
        </g>

        <path
          d={stressPath}
          className={styles.waveSecondaryGlow}
          filter="url(#stressGlow)"
          data-services-stress-wave-secondary
        />
        <path
          d={stressPath}
          className={styles.waveSecondary}
          data-services-stress-wave-secondary
        />

        <path
          d={mainPath}
          className={styles.waveMainGlow}
          filter="url(#stressGlow)"
          data-services-stress-wave-main
        />
        <path
          d={mainPath}
          className={styles.waveMain}
          data-services-stress-wave-main
        />

        <g
          className={`${styles.pointerLayer} ${active && pointer ? styles.pointerVisible : ''}`}
          data-services-stress-pointer
        >
          <line x1={scanX ?? WIDTH * 0.58} x2={scanX ?? WIDTH * 0.58} y1="44" y2="280" className={styles.scanLine} />
          {pointer && (
            <>
              <circle cx={pointer.x} cy={pointer.y} r="8" className={styles.dotHalo} />
              <circle cx={pointer.x} cy={pointer.y} r="3.2" className={styles.dot} />
            </>
          )}
        </g>
      </svg>
    </div>
  )
}
