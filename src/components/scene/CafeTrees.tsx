import { useMemo } from 'react'

function PalmPlant({
  position,
  scale = 1,
}: {
  position: [number, number, number]
  scale?: number
}) {
  const fronds = useMemo(() => {
    const arr: Array<{ rotY: number; tilt: number; len: number; color: string }> = []
    const colors = ['#486936', '#567a41', '#3d5a2d', '#62884a']
    for (let i = 0; i < 11; i++) {
      arr.push({
        rotY: (i / 11) * Math.PI * 2 + (i % 2) * 0.2,
        tilt: 0.35 + (i % 3) * 0.22,
        len: 0.52 + (i % 3) * 0.14,
        color: colors[i % colors.length],
      })
    }
    return arr
  }, [])

  return (
    <group position={position} scale={scale}>
      {/* Textured stoneware planter */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.21, 0.16, 0.48, 20]} />
        <meshStandardMaterial color="#dfd6c7" roughness={0.85} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.19, 18]} />
        <meshStandardMaterial color="#3a281d" roughness={0.95} />
      </mesh>
      {/* Arched palm fronds */}
      {fronds.map((f, idx) => (
        <group
          key={idx}
          position={[0, 0.46, 0]}
          rotation={[0, f.rotY, 0]}
        >
          {/* Stem */}
          <mesh position={[0, f.len * 0.45, 0.08]} rotation={[f.tilt, 0, 0]} castShadow>
            <cylinderGeometry args={[0.008, 0.014, f.len, 6]} />
            <meshStandardMaterial color="#4b6836" roughness={0.8} />
          </mesh>
          {/* Leaf blades along stem */}
          {[0.45, 0.65, 0.85, 1.0].map((t, j) => (
            <group
              key={j}
              position={[
                0,
                f.len * t * Math.cos(f.tilt * 0.6),
                f.len * t * Math.sin(f.tilt * 0.9) + 0.06,
              ]}
              rotation={[f.tilt + 0.25, 0, 0]}
            >
              <mesh
                position={[0.055, 0, 0]}
                rotation={[0, 0.25, -0.25]}
                scale={[1.8, 0.15, 0.55]}
                castShadow
              >
                <sphereGeometry args={[0.06, 8, 6]} />
                <meshStandardMaterial color={f.color} roughness={0.75} />
              </mesh>
              <mesh
                position={[-0.055, 0, 0]}
                rotation={[0, -0.25, 0.25]}
                scale={[1.8, 0.15, 0.55]}
                castShadow
              >
                <sphereGeometry args={[0.06, 8, 6]} />
                <meshStandardMaterial color={f.color} roughness={0.75} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

export default function CafeTrees() {
  return (
    <group name="cafe-trees">
      {/* Front-left corner by espresso bar */}
      <PalmPlant position={[-2.55, 0, -2.55]} scale={1.08} />
      {/* Front-right corner by window */}
      <PalmPlant position={[2.55, 0, -2.55]} scale={1.02} />
      {/* Back-right corner by entrance */}
      <PalmPlant position={[2.52, 0, 2.52]} scale={0.95} />
    </group>
  )
}
