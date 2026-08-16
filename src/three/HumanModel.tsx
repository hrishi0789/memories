import { useRef, useEffect, forwardRef, useImperativeHandle } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

interface HumanModelProps {
  mouseX: React.MutableRefObject<{ x: number; y: number }>
  opacity?: number
  visible?: boolean
}

export interface HumanModelHandle {
  setOpacity: (v: number) => void
  setVisible: (v: boolean) => void
}

// Model asset is ~1.8 world units tall at scale 1
const MODEL_HEIGHT_AT_SCALE1 = 1.8

export const HumanModel = forwardRef<HumanModelHandle, HumanModelProps>(
  function HumanModel({ mouseX, opacity = 1, visible = true }, ref) {
    const { scene } = useGLTF('/models/rigged_character.glb')
    const { camera, size } = useThree()
    const groupRef = useRef<THREE.Group>(null)
    const headRef = useRef<THREE.Object3D | null>(null)
    const spineRef = useRef<THREE.Object3D | null>(null)
    const smoothRot = useRef({ x: 0, y: 0 })
    const meshesRef = useRef<THREE.Mesh[]>([])

    useEffect(() => {
      meshesRef.current = []
      scene.traverse((child) => {
        const name = child.name.toLowerCase()
        if ((name.includes('head') || name.includes('neck')) && !headRef.current) {
          headRef.current = child
        }
        if ((name.includes('spine') || name.includes('chest') || name.includes('upper')) && !spineRef.current) {
          spineRef.current = child
        }
        if (child instanceof THREE.Mesh) {
          meshesRef.current.push(child)
          const mat = child.material as THREE.MeshStandardMaterial
          if (mat) { mat.transparent = true; mat.opacity = opacity; mat.needsUpdate = true }
        }
      })
    }, [scene])

    useImperativeHandle(ref, () => ({
      setOpacity: (v: number) => {
        meshesRef.current.forEach((mesh) => {
          const mat = mesh.material as THREE.MeshStandardMaterial
          if (mat) { mat.opacity = v; mat.needsUpdate = true }
        })
        if (groupRef.current) groupRef.current.visible = v > 0.01
      },
      setVisible: (v: boolean) => {
        if (groupRef.current) groupRef.current.visible = v
      },
    }))

    useFrame(() => {
      if (!groupRef.current) return

      // Compute how many world units fit in viewport height at the model's Z depth
      const cam = camera as THREE.PerspectiveCamera
      const dist = Math.abs(cam.position.z)
      const vfov = (cam.fov * Math.PI) / 180
      const worldH = 2 * Math.tan(vfov / 2) * dist
      const worldW = worldH * (size.width / size.height)
      const isMobile = size.width < 768

      // Scale model to fill 95% of viewport height
      const targetScale = (worldH * (isMobile ? 0.72 : 0.95)) / MODEL_HEIGHT_AT_SCALE1
      // Position: x = right quarter of world width, y = bottom of viewport so feet touch edge
      const targetX = worldW * (isMobile ? 0.15 : 0.22)
      const targetY = -(worldH * (isMobile ? 0.62 : 0.5))

      groupRef.current.scale.setScalar(targetScale)
      groupRef.current.position.set(targetX, targetY, 0)

      // Head tracking
      const { x, y } = mouseX.current
      smoothRot.current.x += (y * 0.22 - smoothRot.current.x) * 0.07
      smoothRot.current.y += (x * 0.28 - smoothRot.current.y) * 0.07
      const rx = THREE.MathUtils.clamp(-smoothRot.current.x, -0.35, 0.35)
      const ry = THREE.MathUtils.clamp(smoothRot.current.y, -0.45, 0.45)
      if (headRef.current) { headRef.current.rotation.x = rx; headRef.current.rotation.y = ry }
      if (spineRef.current) { spineRef.current.rotation.x = rx * 0.4; spineRef.current.rotation.y = ry * 0.4 }
      if (!headRef.current) { groupRef.current.rotation.y = ry * 0.5; groupRef.current.rotation.x = rx * 0.4 }
    })

    return (
      <group ref={groupRef} visible={visible}>
        <primitive object={scene} />
      </group>
    )
  }
)

useGLTF.preload('/models/rigged_character.glb')
