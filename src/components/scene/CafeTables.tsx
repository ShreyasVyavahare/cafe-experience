import { Html } from '@react-three/drei'
import { useCafeStore, type Table } from '../../store/useCafeStore'

function Chair({
  position,
  rotationY = 0,
}: {
  position: [number, number, number]
  rotationY?: number
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Seat cushion */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.19, 0.19, 0.05, 16]} />
        <meshStandardMaterial color="#6e7a56" roughness={0.85} />
      </mesh>
      {/* Wooden seat frame */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.2, 0.03, 16]} />
        <meshStandardMaterial color="#6e472b" roughness={0.7} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.68, -0.17]} castShadow>
        <boxGeometry args={[0.32, 0.24, 0.04]} />
        <meshStandardMaterial color="#6e472b" roughness={0.7} />
      </mesh>
      {/* Legs */}
      {[
        [-0.13, 0.21, -0.13],
        [0.13, 0.21, -0.13],
        [-0.13, 0.21, 0.13],
        [0.13, 0.21, 0.13],
      ].map(([lx, ly, lz], idx) => (
        <mesh key={idx} position={[lx, ly, lz]} castShadow>
          <cylinderGeometry args={[0.02, 0.016, 0.42, 8]} />
          <meshStandardMaterial color="#5c3b24" roughness={0.75} />
        </mesh>
      ))}
    </group>
  )
}

function getChairOffsets(capacity: number): Array<{ pos: [number, number, number]; rot: number }> {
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
  onSelect,
  hideMarkers,
}: {
  table: Table
  selected: boolean
  onSelect: (id: string) => void
  hideMarkers?: boolean
}) {
  const isLarge = table.capacity >= 6
  const topW = isLarge ? 1.25 : 0.85
  const topD = isLarge ? 0.85 : 0.85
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
      {/* Tabletop */}
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[topW, 0.045, topD]} />
        <meshStandardMaterial
          color={selected ? '#9a653c' : '#7b4e2d'}
          roughness={0.55}
        />
      </mesh>

      {/* Pedestal column */}
      <mesh position={[0, 0.37, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.72, 12]} />
        <meshStandardMaterial color="#2a2420" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* Base plate */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[0.42, 0.03, 0.42]} />
        <meshStandardMaterial color="#241f1c" roughness={0.6} metalness={0.3} />
      </mesh>

      {/* Small centerpiece pot */}
      <mesh position={[0, 0.82, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.04, 0.09, 12]} />
        <meshStandardMaterial color="#e8dfd2" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow>
        <sphereGeometry args={[0.075, 10, 10]} />
        <meshStandardMaterial color="#5c7a47" roughness={0.9} />
      </mesh>

      {/* Chairs */}
      {chairs.map((c, idx) => (
        <Chair key={idx} position={c.pos} rotationY={c.rot} />
      ))}

      {/* Tap marker */}
      {!hideMarkers && (
        <Html position={[0, 1.22, 0]} center distanceFactor={6}>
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

  return (
    <group name="cafe-tables">
      {tables.map((t) => (
        <SingleTable
          key={t.id}
          table={t}
          selected={t.id === selectedTableId}
          onSelect={onSelectTable}
          hideMarkers={hideMarkers}
        />
      ))}
    </group>
  )
}
