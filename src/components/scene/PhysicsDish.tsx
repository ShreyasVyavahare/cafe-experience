import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import DishModel3D from './DishModels'
import { useMouse } from './useMouseTracker'

interface PhysicsDishProps {
  dishId: string
  position: [number, number, number]
  /** How strongly the cursor repels the dish. */
  repelStrength?: number
  /** Spring stiffness back to home position (0 = no spring). */
  stiffness?: number
  /** Damping of velocity (0..1). */
  damping?: number
  /** Idle float amplitude. */
  floatAmp?: number
  /** Idle float speed. */
  floatSpeed?: number
  /** Whether the dish auto-rotates. */
  spin?: boolean
}

/**
 * A dish that floats idly, springs back to its home position, and scatters
 * away from the cursor — an anti-gravity / playful-physics layer inspired by
 * the Google Anti Gravity experiment.
 */
export default function PhysicsDish({
  dishId,
  position,
  repelStrength = 0.05,
  stiffness = 0.1,
  damping = 0.82,
  floatAmp = 0.018,
  floatSpeed = 1.4,
  spin = true,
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

    // 1) Spring toward home position.
    const toHome = homeRef.clone().sub(meshRef.current.position)
    velRef.current.add(toHome.multiplyScalar(stiffness))

    // 2) Repel from cursor when close (anti-gravity scatter).
    const toMouse = meshRef.current.position.clone().sub(mouseWorldRef.current)
    const dist = toMouse.length()
    const repelRange = 1.6
    if (dist > 0 && dist < repelRange) {
      const force = (1 - dist / repelRange) * repelStrength
      velRef.current.add(toMouse.normalize().multiplyScalar(force))
    }

    // 3) Apply damping + velocity.
    velRef.current.multiplyScalar(damping)
    meshRef.current.position.add(velRef.current)

    // 4) Gentle idle float (sine) so dishes feel weightless.
    offsetRef.current.set(
      Math.sin(t * 1.3) * floatAmp,
      Math.sin(t * 0.9 + 1.2) * floatAmp,
      Math.cos(t * 1.1) * floatAmp
    )
    meshRef.current.position.add(offsetRef.current)

    // 5) Slow spin + a tiny tilt bob.
    if (spin) {
      meshRef.current.rotation.y += 0.018
    }
    meshRef.current.rotation.z = Math.sin(t * 0.45) * 0.018
  })

  return (
    <group ref={meshRef} position={position}>
      <DishModel3D dishId={dishId} />
    </group>
  )
}
