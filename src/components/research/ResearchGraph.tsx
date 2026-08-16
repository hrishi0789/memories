import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import * as d3 from 'd3'
import styles from './ResearchGraph.module.css'

type GraphDatum = {
  week: number
  performance: number
  stress: number
}

const data: GraphDatum[] = [
  { week: 0, performance: 96, stress: 15 },
  { week: 1, performance: 94, stress: 18 },
  { week: 2, performance: 91, stress: 24 },
  { week: 3, performance: 86, stress: 32 },
  { week: 4, performance: 80, stress: 42 },
  { week: 5, performance: 73, stress: 53 },
  { week: 6, performance: 67, stress: 61 },
  { week: 7, performance: 62, stress: 70 },
  { week: 8, performance: 58, stress: 79 },
  { week: 9, performance: 61, stress: 74 },
  { week: 10, performance: 66, stress: 68 },
  { week: 11, performance: 72, stress: 56 },
  { week: 12, performance: 79, stress: 43 },
]

export function ResearchGraph() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const scanLineRef = useRef<SVGLineElement | null>(null)
  const markerRef = useRef<SVGGElement | null>(null)
  const tooltipRef = useRef<SVGGElement | null>(null)

  const activeIndexRef = useRef(7)

  const [activeIndex, setActiveIndex] = useState(7)
  const [tooltip, setTooltip] = useState({
    x: 0,
    y: 0,
    week: data[7].week,
    performance: data[7].performance,
    stress: data[7].stress,
  })

  const width = 440
  const height = 280
  const margin = { top: 16, right: 18, bottom: 30, left: 34 }

  const xScale = useMemo(
    () => d3.scaleLinear().domain([0, 12]).range([margin.left, width - margin.right]),
    [margin.left, margin.right],
  )

  const yPerformance = useMemo(
    () => d3.scaleLinear().domain([50, 100]).range([height - margin.bottom, margin.top]),
    [height, margin.bottom, margin.top],
  )

  const yStress = useMemo(
    () => d3.scaleLinear().domain([0, 90]).range([height - margin.bottom, margin.top]),
    [height, margin.bottom, margin.top],
  )

  const performanceLine = useMemo(
    () =>
      d3
        .line<GraphDatum>()
        .x((d: GraphDatum) => xScale(d.week))
        .y((d: GraphDatum) => yPerformance(d.performance))
        .curve(d3.curveMonotoneX),
    [xScale, yPerformance],
  )

  const performanceArea = useMemo(
    () =>
      d3
        .area<GraphDatum>()
        .x((d: GraphDatum) => xScale(d.week))
        .y0(height - margin.bottom)
        .y1((d: GraphDatum) => yPerformance(d.performance))
        .curve(d3.curveMonotoneX),
    [xScale, yPerformance, height, margin.bottom],
  )

  const stressLine = useMemo(
    () =>
      d3
        .line<GraphDatum>()
        .x((d: GraphDatum) => xScale(d.week))
        .y((d: GraphDatum) => yStress(d.stress))
        .curve(d3.curveMonotoneX),
    [xScale, yStress],
  )

  const highlightStart = xScale(5.7)
  const highlightEnd = xScale(9.3)
  const markerX = xScale(data[activeIndex].week)
  const markerY = yPerformance(data[activeIndex].performance)

  useEffect(() => {
    const point = data[activeIndex]
    const x = xScale(point.week)
    const y = yPerformance(point.performance)

    gsap.to(scanLineRef.current, {
      attr: { x1: x, x2: x },
      duration: 0.25,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(markerRef.current, {
      attr: { transform: `translate(${x} ${y})` },
      duration: 0.25,
      ease: 'power2.out',
      overwrite: true,
    })
    gsap.to(tooltipRef.current, {
      attr: { transform: `translate(${x}, ${y - 14})` },
      duration: 0.23,
      ease: 'power2.out',
      overwrite: true,
    })
  }, [activeIndex, xScale, yPerformance])

  const handleMove = (event: React.MouseEvent<SVGSVGElement>) => {
    if (rootRef.current?.dataset.active !== 'true') return

    const rect = event.currentTarget.getBoundingClientRect()
    const relativeX = ((event.clientX - rect.left) / rect.width) * width

    const nearest = data.reduce((closest, point) => {
      const current = Math.abs(xScale(point.week) - relativeX)
      const best = Math.abs(xScale(closest.week) - relativeX)
      return current < best ? point : closest
    }, data[0])

    const index = data.findIndex((point) => point.week === nearest.week)
    if (index !== activeIndexRef.current) {
      activeIndexRef.current = index
      setActiveIndex(index)

      const point = data[index]
      const x = xScale(point.week)
      const y = yPerformance(point.performance)
      setTooltip({
        x,
        y,
        week: point.week,
        performance: point.performance,
        stress: point.stress,
      })
    }

    gsap.to(scanLineRef.current, { autoAlpha: 1, duration: 0.18, overwrite: true })
    gsap.to(markerRef.current, { autoAlpha: 1, duration: 0.18, overwrite: true })
    gsap.to(tooltipRef.current, { autoAlpha: 1, duration: 0.18, overwrite: true })
  }

  const handleLeave = () => {
    if (rootRef.current?.dataset.active !== 'true') return

    gsap.to(scanLineRef.current, { autoAlpha: 0, duration: 0.26, overwrite: true })
    gsap.to(tooltipRef.current, { autoAlpha: 0, duration: 0.24, overwrite: true })
    gsap.to(markerRef.current, { autoAlpha: 1, duration: 0.2, overwrite: true })
    const restingX = xScale(data[7].week)
    const restingY = yPerformance(data[7].performance)
    activeIndexRef.current = 7
    setActiveIndex(7)
    setTooltip((prev) => ({
      ...prev,
      x: restingX,
      y: restingY,
      week: data[7].week,
      performance: data[7].performance,
      stress: data[7].stress,
    }))
  }

  return (
    <div
      ref={rootRef}
      className={styles.graphCard}
      data-research-graph-root
      data-active="false"
      aria-label="Cortisol and cognition graph"
    >
      <div className={styles.header}>
        <span className={styles.label}>Stress signature</span>
        <span className={styles.meta}>12-week load</span>
        <span className={styles.metaSubtle}>Illustrative model</span>
      </div>

      <svg
        className={styles.svg}
        data-research-graph-svg
        viewBox={`0 0 ${width} ${height}`}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
      >
        <defs>
          <linearGradient id="performance-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="rgba(98,168,255,0.48)" />
            <stop offset="100%" stopColor="rgba(98,168,255,0.04)" />
          </linearGradient>
          <linearGradient id="performance-stroke" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#90d0ff" />
            <stop offset="100%" stopColor="#5d7dff" />
          </linearGradient>
        </defs>

        <g className={styles.grid} data-research-graph-grid>
          {[0, 1, 2, 3, 4].map((value) => {
            const y = yPerformance(50 + value * 10)
            return <line key={value} x1={margin.left} x2={width - margin.right} y1={y} y2={y} />
          })}

          {data.map((point) => (
            <line
              key={`v-${point.week}`}
              x1={xScale(point.week)}
              x2={xScale(point.week)}
              y1={margin.top}
              y2={height - margin.bottom}
            />
          ))}
        </g>

        <rect
          x={highlightStart}
          y={margin.top}
          width={Math.max(highlightEnd - highlightStart, 4)}
          height={height - margin.top - margin.bottom}
          className={styles.highlight}
          data-research-graph-highlight
        />

        <path d={performanceArea(data) ?? undefined} className={styles.areaPath} />
        <path d={stressLine(data) ?? undefined} className={styles.stressPath} data-research-graph-stress />
        <path d={performanceLine(data) ?? undefined} className={styles.linePath} data-research-graph-cognition />

        <line
          ref={scanLineRef}
          x1={markerX}
          x2={markerX}
          y1={margin.top}
          y2={height - margin.bottom}
          className={styles.scanLine}
          data-research-graph-scanline
        />

        {data.map((point) => (
          <circle
            key={point.week}
            cx={xScale(point.week)}
            cy={yPerformance(point.performance)}
            r={2.8}
            className={styles.pointGhost}
          />
        ))}

        <g ref={markerRef} transform={`translate(${markerX} ${markerY})`} data-research-graph-marker>
          <circle r={8} className={styles.pointHalo} />
          <circle r={4.8} className={styles.point} />
        </g>

        <g ref={tooltipRef} transform={`translate(${tooltip.x}, ${tooltip.y - 14})`} className={styles.tooltipWrap} data-research-graph-tooltip>
            <rect className={styles.tooltipBox} x={12} y={-52} width={122} height={54} rx={12} />
            <text x={24} y={-32} className={styles.tooltipTitle}>Week {tooltip.week}</text>
            <text x={24} y={-16} className={styles.tooltipBody}>{tooltip.performance}% cognition</text>
            <text x={24} y={-3} className={styles.tooltipBodyMuted}>{tooltip.stress}% stress load</text>
        </g>

        <g className={styles.annotation} data-research-graph-annotation>
          <text x={xScale(7.1)} y={yStress(83)}>stress peak window</text>
        </g>

        <g className={styles.axisLabels} data-research-graph-axis>
          <text x={margin.left} y={height - 8}>0</text>
          <text x={xScale(6)} y={height - 8}>6</text>
          <text x={xScale(12)} y={height - 8}>12</text>
          <text x={margin.left + 2} y={margin.top + 10}>50%</text>
          <text x={width - margin.right - 30} y={margin.top + 10}>Cognition</text>
        </g>
      </svg>
    </div>
  )
}
