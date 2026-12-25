import { useEffect } from 'react'
import { OrbitControls, useTexture } from '@react-three/drei'
import * as THREE from 'three'

export default function TablePanorama({ url }: { url: string }) {
  const texture = useTexture(url)

  useEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.needsUpdate = true
  }, [texture])

  return (
    <>
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[8, 48, 32]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>
      <OrbitControls
        makeDefault
        enableZoom={false}
        enablePan={false}
        rotateSpeed={-0.45}
      />
    </>
  )
}
