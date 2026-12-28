import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { EventModeId, Table } from '../../store/useCafeStore'

/**
 * A flickering flame with an emissive glow sprite so candlelight feels alive
 * without needing WebGL post-processing bloom.
 */
function CandleProp({ position }: { position: [number, number, number] }) {
  const flameRef = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const flickerRef = useRef(Math.random() * 100)

  useFrame((state) => {
    const t = state.clock.elapsedTime * 6 + flickerRef.current
    // Random-ish flicker: scale + intensity jitter.
    const flick = 0.85 + Math.sin(t * 2.3) * 0.08 + Math.sin(t * 0.7) * 0.04
    if (flameRef.current) {
      flameRef.current.scale.set(1, flick, 1)
      flameRef.current.position.y = 0.12 + (1 - flick) * 0.01
    }
    if (glowRef.current) {
      glowRef.current.scale.setScalar(0.9 + flick * 0.25)
    }
    if (lightRef.current) {
      lightRef.current.intensity = 0.9 + flick * 0.35
    }
  })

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
      {/* Flame (emissive) */}
      <mesh
        ref={flameRef}
        position={[0, 0.12, 0]}
        scale={[1, 1, 1]}
      >
        <coneGeometry args={[0.011, 0.032, 8]} />
        <meshStandardMaterial
          color="#ffcf70"
          emissive="#ff9b2e"
          emissiveIntensity={4}
        />
      </mesh>
      {/* Glow sprite around flame */}
      <mesh
        ref={glowRef}
        position={[0, 0.135, 0]}
        scale={[0.5, 0.5, 0.5]}
      >
        <sphereGeometry args={[0.03, 12, 12]} />
        <meshStandardMaterial
          color="#ffcf70"
          emissive="#ffb74d"
          emissiveIntensity={2}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, 0.18, 0]}
        color="#ffaa4c"
        intensity={1.2}
        distance={3.4}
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
              emissiveIntensity={3}
            />
          </mesh>
        </group>
      ))}
      <pointLight
        position={[0, 0.3, 0]}
        color="#ffd4a3"
        intensity={1.1}
        distance={3.2}
        decay={2}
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
        intensity={isCandle ? 0.18 : isBirthday ? 0.55 : 0.75}
        color={isCandle ? '#3a1f12' : isBirthday ? '#ffeadd' : '#fff8ec'}
      />
      <directionalLight
        position={[2.2, 3.1, 1.2]}
        intensity={isCandle ? 0.18 : isBirthday ? 0.9 : 1.1}
        color={isCandle ? '#ff9d63' : isBirthday ? '#ffe8d6' : '#fff2dc'}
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
            targetTable.position[0],
            targetTable.position[1] + 0.772,
            targetTable.position[2] - 0.16,
          ]}
        />
      )}
    </group>
  )
}
