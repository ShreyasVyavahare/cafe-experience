import { useMemo } from 'react'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { useCafeStore, type Table } from '../../store/useCafeStore'

function createWoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#7c4e2d'
    ctx.fillRect(0, 0, 256, 256)
    for (let y = 0; y < 256; y += 3) {
      ctx.fillStyle =
        y % 6 === 0 ? 'rgba(54, 30, 14, 0.22)' : 'rgba(165, 114, 72, 0.14)'
      ctx.fillRect(0, y, 256, 2)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  return tex
}

function Chair({
  position,
  rotationY = 0,
}: {
  position: [number, number, number]
  rotationY?: number
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Plush sage-velvet seat cushion */}
      <mesh position={[0, 0.455, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.195, 0.195, 0.048, 22]} />
        <meshStandardMaterial color="#6a7753" roughness={0.88} />
      </mesh>
      {/* Bentwood seat rim */}
      <mesh position={[0, 0.422, 0]} castShadow>
        <cylinderGeometry args={[0.205, 0.205, 0.028, 22]} />
        <meshStandardMaterial color="#6f4528" roughness={0.55} />
      </mesh>
      {/* Curved bentwood backrest */}
      <mesh
        position={[0, 0.67, -0.02]}
        rotation={[Math.PI / 2, 0, Math.PI * 0.2]}
        castShadow
      >
        <torusGeometry args={[0.195, 0.022, 10, 24, Math.PI * 0.6]} />
        <meshStandardMaterial color="#6f4528" roughness={0.55} />
      </mesh>
      {/* Backrest uprights */}
      {[-0.14, 0.14].map((ux, idx) => (
        <mesh
          key={idx}
          position={[ux, 0.55, -0.15]}
          rotation={[0.08, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[0.015, 0.015, 0.26, 8]} />
          <meshStandardMaterial color="#5c3921" roughness={0.6} />
        </mesh>
      ))}
      {/* Tapered splayed legs */}
      {[
        { pos: [-0.14, 0.21, -0.14] as [number, number, number], rot: [0.08, 0, -0.08] as [number, number, number] },
        { pos: [0.14, 0.21, -0.14] as [number, number, number], rot: [0.08, 0, 0.08] as [number, number, number] },
        { pos: [-0.14, 0.21, 0.14] as [number, number, number], rot: [-0.08, 0, -0.08] as [number, number, number] },
        { pos: [0.14, 0.21, 0.14] as [number, number, number], rot: [-0.08, 0, 0.08] as [number, number, number] },
      ].map((leg, idx) => (
        <mesh key={idx} position={leg.pos} rotation={leg.rot} castShadow>
          <cylinderGeometry args={[0.018, 0.012, 0.43, 10]} />
          <meshStandardMaterial color="#5c3921" roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

function getChairOffsets(
  capacity: number
): Array<{ pos: [number, number, number]; rot: number }> {
  if (capacity <= 2) {
    return [
      { pos: [0, 0, 0.56], rot: Math.PI },
      { pos: [0, 0, -0.56], rot: 0 },
    ]
  }
  if (capacity <= 4) {
    return [
      { pos: [0, 0, 0.62], rot: Math.PI },
      { pos: [0, 0, -0.62], rot: 0 },
      { pos: [0.62, 0, 0], rot: -Math.PI / 2 },
      { pos: [-0.62, 0, 0], rot: Math.PI / 2 },
    ]
  }
  return [
    { pos: [-0.35, 0, 0.65], rot: Math.PI },
    { pos: [0.35, 0, 0.65], rot: Math.PI },
    { pos: [-0.35, 0, -0.65], rot: 0 },
    { pos: [0.35, 0, -0.65], rot: 0 },
    { pos: [0.78, 0, 0], rot: -Math.PI / 2 },
    { pos: [-0.78, 0, 0], rot: Math.PI / 2 },
  ]
}

function SingleTable({
  table,
  selected,
  woodTex,
  onSelect,
  hideMarkers,
}: {
  table: Table
  selected: boolean
  woodTex: THREE.CanvasTexture
  onSelect: (id: string) => void
  hideMarkers?: boolean
}) {
  const isLarge = table.capacity >= 6
  const topW = isLarge ? 1.25 : 0.88
  const topD = isLarge ? 0.88 : 0.88
  const chairs = getChairOffsets(table.capacity)

  return (
    <group
      position={table.position}
      rotation={[0, table.rotationY || 0, 0]}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(table.id)
      }}
    >
      {/* Wood-grain tabletop */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[topW, 0.042, topD]} />
        <meshStandardMaterial
          map={woodTex}
          color={selected ? '#d4a67e' : '#ffffff'}
          roughness={0.38}
        />
      </mesh>
      {/* Warm brass edge inlay */}
      <mesh position={[0, 0.728, 0]}>
        <boxGeometry args={[topW - 0.04, 0.008, topD - 0.04]} />
        <meshStandardMaterial color="#3c2617" roughness={0.6} />
      </mesh>

      {/* Matte black cast-iron pedestal */}
      <mesh position={[0, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.052, 0.71, 16]} />
        <meshStandardMaterial color="#211d1a" roughness={0.45} metalness={0.45} />
      </mesh>

      {/* Stepped cast-iron base */}
      <mesh position={[0, 0.018, 0]} receiveShadow>
        <cylinderGeometry args={[0.25, 0.28, 0.036, 20]} />
        <meshStandardMaterial color="#1d1916" roughness={0.45} metalness={0.45} />
      </mesh>

      {/* Ceramic vase + multi-leaf herb centerpiece */}
      <group position={[0, 0.77, -0.06]}>
        <mesh position={[0, 0.042, 0]} castShadow>
          <cylinderGeometry args={[0.036, 0.048, 0.084, 16]} />
          <meshStandardMaterial color="#ede6da" roughness={0.65} />
        </mesh>
        {[-0.4, 0, 0.4].map((ang, i) => (
          <mesh
            key={i}
            position={[Math.sin(ang) * 0.025, 0.11, Math.cos(ang) * 0.015]}
            rotation={[0.25, ang, 0.2]}
            scale={[0.8, 1.4, 0.35]}
            castShadow
          >
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial color="#527340" roughness={0.8} />
          </mesh>
        ))}
      </group>

      {/* Brass table tent */}
      <mesh position={[0.18, 0.79, -0.14]} rotation={[0, -0.35, 0]} castShadow>
        <coneGeometry args={[0.026, 0.048, 3]} />
        <meshStandardMaterial color="#c49b4b" metalness={0.75} roughness={0.28} />
      </mesh>

      {/* Chairs */}
      {chairs.map((c, idx) => (
        <Chair key={idx} position={c.pos} rotationY={c.rot} />
      ))}

      {/* Tap marker */}
      {!hideMarkers && (
        <Html position={[0, 1.18, 0]} center zIndexRange={[10, 0]}>
          <button
            type="button"
            className={`table-marker ${selected ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              onSelect(table.id)
            }}
          >
            <span className="tm-dot" />
            <span>{table.label}</span>
            <span className="tm-cap">{table.capacity} seats</span>
          </button>
        </Html>
      )}
    </group>
  )
}

export default function CafeTables({
  onSelectTable,
  hideMarkers,
}: {
  onSelectTable: (id: string) => void
  hideMarkers?: boolean
}) {
  const tables = useCafeStore((s) => s.content?.tables || [])
  const selectedTableId = useCafeStore((s) => s.selectedTableId)
  const woodTex = useMemo(() => createWoodTexture(), [])

  return (
    <group name="cafe-tables">
      {tables.map((t) => (
        <SingleTable
          key={t.id}
          table={t}
          selected={t.id === selectedTableId}
          woodTex={woodTex}
          onSelect={onSelectTable}
          hideMarkers={hideMarkers}
        />
      ))}
    </group>
  )
}
