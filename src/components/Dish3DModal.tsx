import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'
import DishModel3D from './scene/DishModels'

function GlbModel({ url }: { url: string }) {
  const { scene } = useGLTF(url)
  return <primitive object={scene} scale={1.2} />
}

export default function Dish3DModal() {
  const { activeDish3d, setActiveDish3d } = useCafeStore(
    useShallow((s) => ({
      activeDish3d: s.activeDish3d,
      setActiveDish3d: s.setActiveDish3d,
    }))
  )

  if (!activeDish3d) return null

  return (
    <div
      className="menu-overlay"
      onClick={() => setActiveDish3d(null)}
      role="dialog"
      aria-modal="true"
      aria-label={`${activeDish3d.name} 360° 3D view`}
    >
      <div className="dish-3d-modal" onClick={(e) => e.stopPropagation()}>
        <header>
          <div>
            <h3>{activeDish3d.name}</h3>
            <p>Drag 360° to inspect · Pinch to zoom</p>
          </div>
          <button
            className="close-btn"
            onClick={() => setActiveDish3d(null)}
            aria-label="Close 3D view"
          >
            ✕
          </button>
        </header>
        <div className="dish-3d-canvas">
          <Canvas dpr={[1, 2]} shadows camera={{ position: [0.22, 0.24, 0.34], fov: 42 }}>
            <color attach="background" args={['#f5efe6']} />
            <ambientLight intensity={0.95} color="#fff7ea" />
            <directionalLight position={[1.5, 2.5, 1.5]} intensity={1.2} castShadow />
            <Suspense fallback={null}>
              {activeDish3d.glb ? (
                <GlbModel url={activeDish3d.glb} />
              ) : (
                <DishModel3D dishId={activeDish3d.id} scale={1.35} />
              )}
            </Suspense>
            <OrbitControls
              makeDefault
              enablePan={false}
              enableDamping
              autoRotate
              autoRotateSpeed={1.6}
              minDistance={0.22}
              maxDistance={0.65}
            />
          </Canvas>
        </div>
      </div>
    </div>
  )
}
