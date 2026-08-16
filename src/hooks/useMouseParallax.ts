import { useEffect, useRef } from 'react'

interface MouseState {
  x: number // normalized -1 to 1
  y: number // normalized -1 to 1
  rawX: number
  rawY: number
}

export function useMouseParallax() {
  const mouse = useRef<MouseState>({ x: 0, y: 0, rawX: 0, rawY: 0 })
  const smoothed = useRef<MouseState>({ x: 0, y: 0, rawX: 0, rawY: 0 })
  const rafId = useRef<number>(0)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = -((e.clientY / window.innerHeight) * 2 - 1)
      mouse.current = { x: nx, y: ny, rawX: e.clientX, rawY: e.clientY }
    }

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t

    const tick = () => {
      smoothed.current.x = lerp(smoothed.current.x, mouse.current.x, 0.05)
      smoothed.current.y = lerp(smoothed.current.y, mouse.current.y, 0.05)
      smoothed.current.rawX = lerp(smoothed.current.rawX, mouse.current.rawX, 0.05)
      smoothed.current.rawY = lerp(smoothed.current.rawY, mouse.current.rawY, 0.05)
      rafId.current = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', handler, { passive: true })
    rafId.current = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('mousemove', handler)
      cancelAnimationFrame(rafId.current)
    }
  }, [])

  return smoothed
}
