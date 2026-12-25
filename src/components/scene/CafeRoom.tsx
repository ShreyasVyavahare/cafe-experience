import { useEffect } from 'react'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

export const ROOM_W = 6
export const ROOM_H = 3.4
export const ROOM_D = 6

export default function CafeRoom() {
  const textures = useTexture({
    front: '/cafe/room/front.jpg',
    back: '/cafe/room/back.jpg',
    left: '/cafe/room/left.jpg',
    right: '/cafe/room/right.jpg',
    floor: '/cafe/room/floor.jpg',
    ceiling: '/cafe/room/ceiling.jpg',
  })

  useEffect(() => {
    Object.values(textures).forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.anisotropy = 4
      tex.needsUpdate = true
    })
  }, [textures])

  const halfW = ROOM_W / 2
  const halfH = ROOM_H / 2
  const halfD = ROOM_D / 2

  return (
    <group name="cafe-room">
      {/* Front wall (-Z): espresso bar & pastry display */}
      <mesh position={[0, halfH, -halfD]} receiveShadow>
        <planeGeometry args={[ROOM_W, ROOM_H]} />
        <meshStandardMaterial map={textures.front} roughness={0.85} />
      </mesh>

      {/* Back wall (+Z): entrance door */}
      <mesh position={[0, halfH, halfD]} rotation={[0, Math.PI, 0]} receiveShadow>
        <planeGeometry args={[ROOM_W, ROOM_H]} />
        <meshStandardMaterial map={textures.back} roughness={0.85} />
      </mesh>

      {/* Left wall (-X): banquette seating & botanical prints */}
      <mesh
        position={[-halfW, halfH, 0]}
        rotation={[0, Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[ROOM_D, ROOM_H]} />
        <meshStandardMaterial map={textures.left} roughness={0.85} />
      </mesh>

      {/* Right wall (+X): twin windows */}
      <mesh
        position={[halfW, halfH, 0]}
        rotation={[0, -Math.PI / 2, 0]}
        receiveShadow
      >
        <planeGeometry args={[ROOM_D, ROOM_H]} />
        <meshStandardMaterial map={textures.right} roughness={0.85} />
      </mesh>

      {/* Floor (-Y): terracotta hex tiles */}
      <mesh
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial map={textures.floor} roughness={0.8} />
      </mesh>

      {/* Ceiling (+Y): cream plaster & wood beams */}
      <mesh position={[0, ROOM_H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[ROOM_W, ROOM_D]} />
        <meshStandardMaterial map={textures.ceiling} roughness={0.9} />
      </mesh>
    </group>
  )
}
