import { useRef, useMemo, forwardRef, useImperativeHandle } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface ParticleFieldProps {
  count?: number
  spread?: number
}

export interface ParticleFieldHandle {
  setOpacity: (v: number) => void
  setSize: (v: number) => void
  setSpeed: (v: number) => void
  setOrbitRadiusMax: (v: number) => void
  setAvoid: (target: { x: number; y: number; z: number; r: number } | null) => void
}


export const ParticleField = forwardRef<ParticleFieldHandle, ParticleFieldProps>(
  function ParticleField({ count = 200, spread = 4.5 }, ref) {
    // Four meshes: one per colour per layer — no vertexColors, no instanceColor
    const redRef      = useRef<THREE.InstancedMesh>(null)
    const blueRef     = useRef<THREE.InstancedMesh>(null)
    const redGlowRef  = useRef<THREE.InstancedMesh>(null)
    const blueGlowRef = useRef<THREE.InstancedMesh>(null)

    const redMatRef      = useRef<THREE.MeshBasicMaterial>(null)
    const blueMatRef     = useRef<THREE.MeshBasicMaterial>(null)
    const redGlowMatRef  = useRef<THREE.MeshBasicMaterial>(null)
    const blueGlowMatRef = useRef<THREE.MeshBasicMaterial>(null)

    const dummy = useMemo(() => new THREE.Object3D(), [])

    const liveOpacity = useRef(1)
    const liveSizeMul = useRef(1)
    const liveSpeed   = useRef(1)
    const liveOrbitRadiusMax = useRef(999)
    const avoidTarget = useRef<{ x: number; y: number; z: number; r: number } | null>(null)

    const half      = Math.floor(count / 2)
    const redCount  = half
    const blueCount = count - half

    const mkParticles = (n: number) =>
      Array.from({ length: n }, () => {
        const size = Math.random()
        // When orbiting the head: tight radius. When no orbit: spread across scene.
        const orbitR     = 0.5 + Math.random() * spread * 1.1   // wider spread across screen
        const orbitTheta = Math.random() * Math.PI * 2
        // Slight tilt so the ring looks 3D from camera; particles stay near the equator
        const orbitPhi   = (Math.random() - 0.5) * 0.4   // small vertical scatter for depth
        return {
          x: 0, y: 0, z: 0,
          orbitR,
          orbitTheta,
          orbitPhi,
          baseRadius: 0.025 + Math.pow(size, 2.5) * 0.13,
          phase: Math.random() * Math.PI * 2,
          driftSpeed: 0.04 + Math.random() * 0.08,
        }
      })

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const redParticles  = useMemo(() => mkParticles(redCount),  [redCount,  spread])
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const blueParticles = useMemo(() => mkParticles(blueCount), [blueCount, spread])

    useImperativeHandle(ref, () => ({
      setOpacity: (v) => { liveOpacity.current = v },
      setSize:    (v) => { liveSizeMul.current = v },
      setSpeed:   (v) => { liveSpeed.current = v },
      setOrbitRadiusMax: (v) => { liveOrbitRadiusMax.current = v },
      setAvoid:   (t) => { avoidTarget.current = t },
    }))

    useFrame(({ clock }, delta) => {
      const t        = clock.getElapsedTime()
      const opacity  = liveOpacity.current
      const speed    = liveSpeed.current
      const sizeBase = Math.max(liveSizeMul.current * 0.9, 0.3)  // world-space scale; was 0.18×mul
      const orbit    = avoidTarget.current  // orbit centre lives in empty space

      if (redMatRef.current)      redMatRef.current.opacity      = opacity
      if (blueMatRef.current)     blueMatRef.current.opacity     = opacity
      if (redGlowMatRef.current)  redGlowMatRef.current.opacity  = opacity * 0.45
      if (blueGlowMatRef.current) blueGlowMatRef.current.opacity = opacity * 0.45

      // Orbit centre: use provided point or world origin
      const cx = orbit ? orbit.x : 0
      const cy = orbit ? orbit.y : 0
      const cz = orbit ? orbit.z : 0

      const stepGroup = (
        particles: ReturnType<typeof mkParticles>,
        coreRef: React.RefObject<THREE.InstancedMesh | null>,
        glowRef: React.RefObject<THREE.InstancedMesh | null>,
      ) => {
        if (!coreRef.current || !glowRef.current) return
        particles.forEach((p, i) => {
          // Angular velocity: ω = k / r  (closer = faster, Kepler-style)
          const rMax  = liveOrbitRadiusMax.current
          const safeR = Math.min(Math.max(p.orbitR, 0.3), rMax)
          const omega = (speed * 0.38) / safeR

          p.orbitTheta += omega * delta

          // Halo orbit: rotate in XZ plane (horizontal) so particles spread around the head
          // orbitPhi adds slight vertical scatter for depth
          const cosP = Math.cos(p.orbitPhi)
          const sinP = Math.sin(p.orbitPhi)
          const localX = safeR * Math.cos(p.orbitTheta)
          const localY = safeR * sinP                          // small vertical scatter only
          const localZ = safeR * Math.sin(p.orbitTheta) * cosP // main orbit is in XZ

          p.x = cx + localX
          p.y = cy + localY
          p.z = cz + localZ

          const wobble = 1 + 0.06 * Math.sin(t * p.driftSpeed * 5 + p.phase)
          const r = p.baseRadius * sizeBase * wobble

          dummy.position.set(p.x, p.y, p.z)
          dummy.scale.setScalar(r)
          dummy.updateMatrix()
          coreRef.current!.setMatrixAt(i, dummy.matrix)

          dummy.scale.setScalar(r * 2.4)
          dummy.updateMatrix()
          glowRef.current!.setMatrixAt(i, dummy.matrix)
        })
        coreRef.current.instanceMatrix.needsUpdate = true
        glowRef.current.instanceMatrix.needsUpdate = true
      }

      stepGroup(redParticles,  redRef,  redGlowRef)
      stepGroup(blueParticles, blueRef, blueGlowRef)
    })

    return (
      <>
        <instancedMesh ref={redGlowRef} args={[undefined, undefined, redCount]} frustumCulled={false}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial ref={redGlowMatRef} color="#ff5577" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </instancedMesh>
        <instancedMesh ref={blueGlowRef} args={[undefined, undefined, blueCount]} frustumCulled={false}>
          <sphereGeometry args={[1, 8, 8]} />
          <meshBasicMaterial ref={blueGlowMatRef} color="#5588ff" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </instancedMesh>
        <instancedMesh ref={redRef} args={[undefined, undefined, redCount]} frustumCulled={false}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial ref={redMatRef} color="#ff2244" transparent depthWrite={false} />
        </instancedMesh>
        <instancedMesh ref={blueRef} args={[undefined, undefined, blueCount]} frustumCulled={false}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial ref={blueMatRef} color="#2255ff" transparent depthWrite={false} />
        </instancedMesh>
      </>
    )
  }
)
