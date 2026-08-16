import { useRef, forwardRef, useImperativeHandle } from 'react'
import { Canvas, useThree, useFrame } from '@react-three/fiber'
import { Preload } from '@react-three/drei'
import * as THREE from 'three'
import { HumanModel, type HumanModelHandle } from './HumanModel'
import { ParticleField, type ParticleFieldHandle } from './ParticleField'
import { useMouseParallax } from '@/hooks/useMouseParallax'

export interface SceneState {
  humanOpacity: number
  particleOpacity: number
  particleSize: number
  particleSpeed: number
  particleOrbitRadiusMax: number
  particleAvoidTarget: { x: number; y: number; z: number; r: number } | null
  cameraProxy: { px: number; py: number; pz: number; tx: number; ty: number; tz: number; fov: number }
  bgColor: string
}

export const defaultSceneState: SceneState = {
  humanOpacity: 1,
  particleOpacity: 1,
  particleSize: 1,
  particleSpeed: 1,
  particleOrbitRadiusMax: 1.4,   // hero: tight halo around head
  particleAvoidTarget: null,
  cameraProxy: { px: 0, py: 0.3, pz: 6, tx: 0, ty: 0.3, tz: 0, fov: 48 },
  bgColor: '#f5f5f0',
}

export interface ExperienceHandle {
  getState: () => SceneState
  setState: (s: Partial<SceneState>) => void
}

function SceneInner({ stateRef }: { stateRef: React.MutableRefObject<SceneState> }) {
  const { camera, gl, size } = useThree()
  const mouse = useMouseParallax()
  const cam = camera as THREE.PerspectiveCamera
  const humanRef = useRef<HumanModelHandle>(null)
  const particleRef = useRef<ParticleFieldHandle>(null)
  const isMobile = size.width < 768

  useFrame(() => {
    const s = stateRef.current
    cam.position.set(s.cameraProxy.px, s.cameraProxy.py, s.cameraProxy.pz)
    cam.lookAt(s.cameraProxy.tx, s.cameraProxy.ty, s.cameraProxy.tz)
    if (Math.abs(cam.fov - s.cameraProxy.fov) > 0.01) {
      cam.fov = s.cameraProxy.fov
      cam.updateProjectionMatrix()
    }
    gl.setClearColor(s.bgColor, 1)

    if (humanRef.current) {
      humanRef.current.setOpacity(s.humanOpacity)
      humanRef.current.setVisible(s.humanOpacity > 0.01)
    }
    if (particleRef.current) {
      particleRef.current.setOpacity(s.particleOpacity)
      particleRef.current.setSize(s.particleSize)
      particleRef.current.setSpeed(s.particleSpeed)
      particleRef.current.setOrbitRadiusMax(s.particleOrbitRadiusMax)
      particleRef.current.setAvoid(s.particleAvoidTarget)
    }
  })

  return (
    <>
      <ambientLight intensity={1.8} color="#ffffff" />
      <directionalLight position={[4, 6, 4]} intensity={2.4} color="#ffffff" />
      <directionalLight position={[-3, 2, -2]} intensity={0.7} color="#bbccff" />
      <HumanModel ref={humanRef} mouseX={mouse} />
      <ParticleField ref={particleRef} count={isMobile ? 140 : 260} spread={isMobile ? 4.2 : 5} />
      <Preload all />
    </>
  )
}

export const Experience = forwardRef<ExperienceHandle, { className?: string }>(
  function Experience({ className }, ref) {
    const stateRef = useRef<SceneState>({ ...defaultSceneState })

    useImperativeHandle(ref, () => ({
      getState: () => stateRef.current,
      setState: (partial) => { Object.assign(stateRef.current, partial) },
    }))

    return (
      <Canvas
        className={className}
        camera={{ fov: 48, near: 0.01, far: 100 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        dpr={typeof window !== 'undefined' && window.innerWidth < 768 ? [1, 1.2] : [1, 1.5]}
        onCreated={({ gl }) => {
          gl.setClearColor('#f5f5f0', 1)
          setTimeout(() => window.dispatchEvent(new CustomEvent('canvas-ready')), 800)
        }}
      >
        <SceneInner stateRef={stateRef} />
      </Canvas>
    )
  }
)
