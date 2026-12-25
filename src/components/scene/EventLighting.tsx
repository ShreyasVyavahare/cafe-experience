import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import type { EventModeId, Table } from '../../store/useCafeStore'

function CandleProp({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Brass holder */}
      <mesh position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.03, 14]} />
        <meshStandardMaterial color="#c49b4b" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* Wax cylinder */}
      <mesh position={[0, 0.065, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 0.08, 12]} />
        <meshStandardMaterial color="#fbf5e8" roughness={0.6} />
      </mesh>
      {/* Flame */}
      <mesh position={[0, 0.12, 0]}>
        <coneGeometry args={[0.011, 0.03, 8]} />
        <meshStandardMaterial
          color="#ffcf70"
          emissive="#ff9b2e"
          emissiveIntensity={2.2}
        />
      </mesh>
      <pointLight
        position={[0, 0.18, 0]}
        color="#ffaa4c"
        intensity={1.1}
        distance={3.2}
        decay={2}
      />
    </group>
  )
}

function BirthdayProps({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Cake plate */}
      <mesh position={[0, 0.012, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.11, 0.024, 18]} />
        <meshStandardMaterial color="#f5efe6" roughness={0.3} />
      </mesh>
      {/* Cake base */}
      <mesh position={[0, 0.06, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 18]} />
        <meshStandardMaterial color="#f7d6c4" roughness={0.7} />
      </mesh>
      {/* Frosting top */}
      <mesh position={[0, 0.105, 0]}>
        <cylinderGeometry args={[0.102, 0.102, 0.015, 18]} />
        <meshStandardMaterial color="#e07a5f" roughness={0.5} />
      </mesh>
      {/* Candles */}
      {[-0.035, 0, 0.035].map((cx, i) => (
        <group key={i} position={[cx, 0.13, 0]}>
          <mesh>
            <cylinderGeometry args={[0.005, 0.005, 0.04, 6]} />
            <meshStandardMaterial color="#fff" />
          </mesh>
          <mesh position={[0, 0.028, 0]}>
            <sphereGeometry args={[0.008, 6, 6]} />
            <meshStandardMaterial
              color="#ffd166"
              emissive="#ff9f1c"
              emissiveIntensity={2}
            />
          </mesh>
        </group>
      ))}
      <pointLight
        position={[0, 0.3, 0]}
        color="#ffd4a3"
        intensity={0.9}
        distance={2.8}
      />
    </group>
  )
}

export default function EventLighting({
  mode,
  tables,
  selectedTable,
}: {
  mode: EventModeId
  tables: Table[]
  selectedTable: Table | null
}) {
  const { invalidate } = useThree()

  useEffect(() => {
    invalidate()
  }, [mode, selectedTable, invalidate])

  const isCandle = mode === 'candlelight'
  const isBirthday = mode === 'birthday'
  const targetTable = selectedTable || tables[0] || null

  return (
    <group name="event-lighting">
      <ambientLight
        intensity={isCandle ? 0.24 : isBirthday ? 0.65 : 0.85}
        color={isCandle ? '#4b2d1b' : isBirthday ? '#fff1e6' : '#fff8ec'}
      />
      <directionalLight
        position={[2.2, 3.1, 1.2]}
        intensity={isCandle ? 0.28 : isBirthday ? 0.95 : 1.18}
        color={isCandle ? '#ffba7a' : isBirthday ? '#ffe8d6' : '#fff2dc'}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />

      {isCandle &&
        tables.map((t) => (
          <CandleProp
            key={t.id}
            position={[t.position[0] + 0.14, t.position[1] + 0.77, t.position[2]]}
          />
        ))}

      {isBirthday && targetTable && (
        <BirthdayProps
          position={[
            targetTable.position[0] - 0.16,
            targetTable.position[1] + 0.77,
            targetTable.position[2] + 0.08,
          ]}
        />
      )}
    </group>
  )
}
