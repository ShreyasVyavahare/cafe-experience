import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { useCafeStore } from '../store/useCafeStore'
import CafeRoom from './scene/CafeRoom'
import CafeTables from './scene/CafeTables'
import MenuButton from './MenuButton'

export default function Explore() {
  const { content, selectedTableId, enterTableView, setScreen } = useCafeStore(
    (s) => ({
      content: s.content,
      selectedTableId: s.selectedTableId,
      enterTableView: s.enterTableView,
      setScreen: s.setScreen,
    })
  )

  return (
    <div className="page explore">
      <div className="explore-hud-top">
        <button
          className="hud-pill"
          onClick={() => setScreen('entrance')}
          aria-label="Back to entrance"
        >
          ← Entrance
        </button>
        <div className="hud-title">{content?.name || '[CAFE NAME]'}</div>
        <button
          className="hud-pill primary"
          onClick={() => setScreen('booking')}
        >
          Skip to booking
        </button>
      </div>

      <div className="canvas-wrap">
        <Canvas
          dpr={[1, 2]}
          shadows
          camera={{ position: [0, 1.65, 2.25], fov: 56, near: 0.1, far: 25 }}
        >
          <color attach="background" args={['#2e231b']} />
          <ambientLight intensity={0.75} color="#fff7ea" />
          <directionalLight
            position={[2.2, 3.1, 1.2]}
            intensity={1.1}
            color="#fff2dc"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <Suspense fallback={null}>
            <CafeRoom />
            <CafeTables onSelectTable={enterTableView} />
          </Suspense>
          <OrbitControls
            makeDefault
            target={[0, 1.15, -0.5]}
            enablePan={false}
            minDistance={0.8}
            maxDistance={3.2}
            minPolarAngle={0.35}
            maxPolarAngle={Math.PI * 0.54}
          />
        </Canvas>
      </div>

      <div className="explore-hud-bottom">
        <p className="hud-hint">
          {selectedTableId
            ? 'Tap a table marker to sit, or book your table.'
            : 'Drag to look around · Tap a table marker to preview seats.'}
        </p>
      </div>

      <MenuButton />
    </div>
  )
}
