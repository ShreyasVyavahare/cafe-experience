import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import DishModel3D from './DishModels'
import { useMouse } from './useMouseTracker'

interface PhysicsDishProps {
  dishId: string
  position: [number, number, number]
  /** How strongly the cursor repels the dish. Set 0 to disable repulsion. */
  repelStrength?: number
  /** Spring stiffness back to home position (0 = no spring). */
  stiffness?: number
  /** Damping of velocity (0..1). */
  damping?: number
  /** Idle float amplitude (0 = no floating). */
  floatAmp?: number
  /** Idle float speed. */
  floatSpeed?: number
  /** Whether the dish auto-rotates. */
  spin?: boolean
  /** When true, the dish sits completely still unless nudged. */
  static?: boolean
}

/**
 * A dish that can sit still on a table or float playfully.
 * Defaults are now static — dishes stay put like real plates.
 */
export default function PhysicsDish({
  dishId,
  position,
  repelStrength = 0.03,
  stiffness = 0.15,
  damping = 0.85,
  floatAmp = 0,
  floatSpeed = 1.4,
  spin = false,
  static: isStatic = false,
}: PhysicsDishProps) {
  const meshRef = useRef<THREE.Object3D>(null)
  const { mouse } = useMouse()

  const homeRef = useMemo(() => new THREE.Vector3(...position), [position])
  const velRef = useRef(new THREE.Vector3())
  const offsetRef = useRef(new THREE.Vector3())
  const phaseRef = useRef(Math.random() * Math.PI * 2)
  const mouseWorldRef = useRef(new THREE.Vector3())

  useFrame((state) => {
    if (!meshRef.current) return
    const t = state.clock.elapsedTime * floatSpeed + phaseRef.current

    // Map normalized mouse to a rough world-space repulsion vector.
    mouseWorldRef.current.set(mouse.x * 2.2, -mouse.y * 1.6, 0)

    // 1) Spring toward home position (keeps dishes from drifting away).
    const toHome = homeRef.clone().sub(meshRef.current.position)
    velRef.current.add(toHome.multiplyScalar(stiffness))

    // 2) Repel from cursor when close (gentle scatter on tables).
    if (!isStatic && repelStrength > 0) {
      const toMouse = meshRef.current.position.clone().sub(mouseWorldRef.current)
      const dist = toMouse.length()
      const repelRange = 1.6
      if (dist > 0 && dist < repelRange) {
        const force = (1 - dist / repelRange) * repelStrength
        velRef.current.add(toMouse.normalize().multiplyScalar(force))
      }
    }

    // 3) Apply damping + velocity.
    velRef.current.multiplyScalar(damping)
    meshRef.current.position.add(velRef.current)

    // 4) Gentle idle float (disabled by default for table realism).
    if (!isStatic && floatAmp > 0) {
      offsetRef.current.set(
        Math.sin(t * 1.3) * floatAmp,
        Math.sin(t * 0.9 + 1.2) * floatAmp,
        Math.cos(t * 1.1) * floatAmp
      )
      meshRef.current.position.add(offsetRef.current)
    }

    // 5) Slow spin (disabled by default for table realism).
    if (!isStatic && spin) {
      meshRef.current.rotation.y += 0.018
    }
    if (!isStatic) {
      meshRef.current.rotation.z = Math.sin(t * 0.45) * 0.018
    }
  })

  return (
    <group ref={meshRef} position={position}>
      <DishModel3D dishId={dishId} />
    </group>
  )
}
