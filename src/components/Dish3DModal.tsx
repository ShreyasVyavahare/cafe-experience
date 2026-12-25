import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'

function DishModel({ url }: { url: string }) {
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

  if (!activeDish3d || !activeDish3d.glb) return null

  return (
    <div
      className="menu-overlay"
      onClick={() => setActiveDish3d(null)}
      role="dialog"
      aria-modal="true"
      aria-label={`${activeDish3d.name} 3D view`}
    >
      <div className="dish-3d-modal" onClick={(e) => e.stopPropagation()}>
        <header>
          <div>
            <h3>{activeDish3d.name}</h3>
            <p>Drag to rotate</p>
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
          <Canvas dpr={[1, 2]} camera={{ position: [0, 0.8, 1.6], fov: 45 }}>
            <ambientLight intensity={0.9} />
            <directionalLight position={[2, 3, 2]} intensity={1.1} />
            <Suspense fallback={null}>
              <DishModel url={activeDish3d.glb} />
            </Suspense>
            <OrbitControls enablePan={false} />
          </Canvas>
        </div>
      </div>
    </div>
  )
}
