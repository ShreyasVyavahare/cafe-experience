import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { Table } from '../../store/useCafeStore'

export interface WalkthroughStop {
  id: string
  label: string
  pos: [number, number, number]
  lookAt: [number, number, number]
}

export function buildWalkthroughStops(tables: Table[]): WalkthroughStop[] {
  const stops: WalkthroughStop[] = [
    {
      id: 'entrance',
      label: 'Entrance',
      pos: [0, 1.55, 2.55],
      lookAt: [0, 1.35, -2.5],
    },
    {
      id: 'overview',
      label: 'Room overview',
      pos: [-1.05, 1.75, 1.7],
      lookAt: [0.35, 1.25, -0.8],
    },
  ]

  tables.forEach((t) => {
    const [tx, ty, tz] = t.position
    const camX = THREE.MathUtils.clamp(tx * 0.55, -1.9, 1.9)
    const camZ = THREE.MathUtils.clamp(tz + 1.55, -2.0, 2.55)
    stops.push({
      id: t.id,
      label: t.label,
      pos: [camX, ty + 1.48, camZ],
      lookAt: [tx, ty + 0.88, tz],
    })
  })

  stops.push({
    id: 'menu',
    label: 'Counter & Menu',
    pos: [0, 1.52, -0.85],
    lookAt: [0, 1.35, -3.0],
  })

  return stops
}

export default function CameraRig({
  stops,
  progressRef,
  tableViewActive,
  freeLook,
  selectedTable,
  reducedMotion,
}: {
  stops: WalkthroughStop[]
  progressRef: React.MutableRefObject<number>
  tableViewActive: boolean
  freeLook: boolean
  selectedTable: Table | null
  reducedMotion: boolean
}) {
  const { camera, size } = useThree()
  const smoothProgress = useRef(0)
  const currentLookAt = useRef(new THREE.Vector3(0, 1.35, -2.5))
  const desiredPos = useMemo(() => new THREE.Vector3(), [])
  const desiredLook = useMemo(() => new THREE.Vector3(), [])

  // Widen FOV on portrait mobile screens so tables stay framed.
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      const aspect = size.width / Math.max(1, size.height)
      const nextFov = aspect < 0.85 ? 72 : 56
      if (camera.fov !== nextFov) {
        camera.fov = nextFov
        camera.updateProjectionMatrix()
      }
    }
  }, [camera, size.width, size.height])

  const { posCurve, lookCurve } = useMemo(() => {
    const posPts = stops.map((s) => new THREE.Vector3(...s.pos))
    const lookPts = stops.map((s) => new THREE.Vector3(...s.lookAt))
    return {
      posCurve: new THREE.CatmullRomCurve3(posPts, false, 'catmullrom', 0.35),
      lookCurve: new THREE.CatmullRomCurve3(lookPts, false, 'catmullrom', 0.35),
    }
  }, [stops])

  // Snap camera once when entering table view so OrbitControls takes over smoothly.
  useEffect(() => {
    if (tableViewActive && selectedTable) {
      const [tx, ty, tz] = selectedTable.position
      const rot = selectedTable.rotationY || 0
      const seatOffset = new THREE.Vector3(0, 0.56, 0.92).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        rot
      )
      camera.position.set(
        THREE.MathUtils.clamp(tx + seatOffset.x, -2.5, 2.5),
        ty + 0.78 + seatOffset.y,
        THREE.MathUtils.clamp(tz + seatOffset.z, -2.5, 2.5)
      )
      camera.lookAt(tx, ty + 0.82, tz)
    }
  }, [tableViewActive, selectedTable, camera])

  useFrame((_, delta) => {
    if (tableViewActive || freeLook) return

    const targetT = THREE.MathUtils.clamp(progressRef.current, 0, 1)
    const damp = reducedMotion ? 1 : 1 - Math.exp(-9 * Math.min(delta, 0.1))
    smoothProgress.current = THREE.MathUtils.lerp(
      smoothProgress.current,
      targetT,
      damp
    )

    posCurve.getPointAt(smoothProgress.current, desiredPos)
    lookCurve.getPointAt(smoothProgress.current, desiredLook)

    camera.position.lerp(desiredPos, damp)
    currentLookAt.current.lerp(desiredLook, damp)
    camera.lookAt(currentLookAt.current)
  })

  if (tableViewActive && selectedTable) {
    const [tx, ty, tz] = selectedTable.position
    return (
      <OrbitControls
        makeDefault
        target={[tx, ty + 0.82, tz]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={0.55}
        maxDistance={1.65}
        minPolarAngle={0.22}
        maxPolarAngle={Math.PI * 0.48}
      />
    )
  }

  if (freeLook) {
    return (
      <OrbitControls
        makeDefault
        target={[0, 1.15, -0.3]}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={0.6}
        maxDistance={3.4}
        minPolarAngle={0.3}
        maxPolarAngle={Math.PI * 0.54}
      />
    )
  }

  return null
}
