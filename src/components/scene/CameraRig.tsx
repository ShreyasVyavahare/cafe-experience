import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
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
    const camX = THREE.MathUtils.clamp(tx * 0.72, -2.2, 2.2)
    const camZ = THREE.MathUtils.clamp(tz + 1.3, -2.2, 2.5)
    stops.push({
      id: t.id,
      label: t.label,
      pos: [camX, ty + 1.45, camZ],
      lookAt: [tx, ty + 0.78, tz],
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
  progress,
  tableViewActive,
  selectedTable,
  reducedMotion,
}: {
  stops: WalkthroughStop[]
  progressRef: React.MutableRefObject<number>
  progress: number
  tableViewActive: boolean
  selectedTable: Table | null
  reducedMotion: boolean
}) {
  const { camera, invalidate } = useThree()
  const currentLookAt = useRef(new THREE.Vector3(0, 1.35, -2.5))
  const desiredPos = useMemo(() => new THREE.Vector3(), [])
  const desiredLook = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    invalidate()
  }, [progress, tableViewActive, selectedTable, invalidate])

  const { posCurve, lookCurve } = useMemo(() => {
    const posPts = stops.map((s) => new THREE.Vector3(...s.pos))
    const lookPts = stops.map((s) => new THREE.Vector3(...s.lookAt))
    return {
      posCurve: new THREE.CatmullRomCurve3(posPts, false, 'catmullrom', 0.35),
      lookCurve: new THREE.CatmullRomCurve3(lookPts, false, 'catmullrom', 0.35),
    }
  }, [stops])

  useFrame((_, delta) => {
    if (tableViewActive && selectedTable) {
      // Seated eye-level camera for the selected table
      const [tx, ty, tz] = selectedTable.position
      const rot = selectedTable.rotationY || 0
      const seatOffset = new THREE.Vector3(0, 1.18, 0.72).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        rot
      )
      desiredPos.set(
        THREE.MathUtils.clamp(tx + seatOffset.x, -2.6, 2.6),
        ty + seatOffset.y,
        THREE.MathUtils.clamp(tz + seatOffset.z, -2.6, 2.6)
      )
      desiredLook.set(tx, ty + 0.82, tz)
    } else {
      const t = THREE.MathUtils.clamp(progressRef.current, 0, 1)
      posCurve.getPointAt(t, desiredPos)
      lookCurve.getPointAt(t, desiredLook)
    }

    const damp = reducedMotion ? 1 : 1 - Math.exp(-6 * Math.min(delta, 0.1))
    const posDist = camera.position.distanceTo(desiredPos)
    const lookDist = currentLookAt.current.distanceTo(desiredLook)

    if (posDist > 0.002 || lookDist > 0.002) {
      camera.position.lerp(desiredPos, damp)
      currentLookAt.current.lerp(desiredLook, damp)
      camera.lookAt(currentLookAt.current)
      invalidate()
    }
  })

  return null
}
