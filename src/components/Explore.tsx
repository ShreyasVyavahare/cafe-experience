import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCafeStore } from '../store/useCafeStore'
import CafeRoom from './scene/CafeRoom'
import CafeTables from './scene/CafeTables'
import CameraRig, { buildWalkthroughStops } from './scene/CameraRig'
import MenuButton from './MenuButton'

gsap.registerPlugin(ScrollTrigger)

export default function Explore() {
  const {
    content,
    selectedTableId,
    tableViewActive,
    enterTableView,
    exitTableView,
    setScreen,
    setWalkthroughProgress,
    openMenu,
  } = useCafeStore((s) => ({
    content: s.content,
    selectedTableId: s.selectedTableId,
    tableViewActive: s.tableViewActive,
    enterTableView: s.enterTableView,
    exitTableView: s.exitTableView,
    setScreen: s.setScreen,
    setWalkthroughProgress: s.setWalkthroughProgress,
    openMenu: s.openMenu,
  }))

  const tables = content?.tables || []
  const stops = useMemo(() => buildWalkthroughStops(tables), [tables])
  const selectedTable =
    tables.find((t) => t.id === selectedTableId) || null

  const scrollTrackRef = useRef<HTMLDivElement | null>(null)
  const progressRef = useRef(0)
  const [progress, setProgress] = useState(0)
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    if (tableViewActive) return
    const track = scrollTrackRef.current
    if (!track) return

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: reducedMotion ? 0 : 0.4,
      onUpdate: (self) => {
        progressRef.current = self.progress
        setProgress(self.progress)
        setWalkthroughProgress(self.progress)
      },
    })

    return () => {
      trigger.kill()
    }
  }, [tableViewActive, reducedMotion, setWalkthroughProgress])

  const activeStopIndex = Math.min(
    stops.length - 1,
    Math.round(progress * (stops.length - 1))
  )
  const activeStop = stops[activeStopIndex]

  const jumpToStop = (index: number) => {
    const track = scrollTrackRef.current
    if (!track) return
    const maxScroll = track.scrollHeight - window.innerHeight
    const targetY = (index / Math.max(1, stops.length - 1)) * maxScroll
    window.scrollTo({
      top: targetY,
      behavior: reducedMotion ? 'auto' : 'smooth',
    })
  }

  return (
    <div className="page explore">
      <div className="explore-hud-top">
        <button
          className="hud-pill"
          onClick={() => {
            if (tableViewActive) {
              exitTableView()
            } else {
              setScreen('entrance')
            }
          }}
        >
          {tableViewActive ? '← Back' : '← Entrance'}
        </button>

        <div className="hud-title">{content?.name || '[CAFE NAME]'}</div>

        <button
          className="hud-pill primary"
          onClick={() => setScreen('booking')}
        >
          Skip to booking
        </button>
      </div>

      {/* Fixed 3D Canvas */}
      <div className="canvas-wrap">
        <Canvas
          dpr={[1, 2]}
          shadows
          frameloop="demand"
          camera={{ position: [0, 1.55, 2.55], fov: 56, near: 0.1, far: 25 }}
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
            <CafeTables
              onSelectTable={enterTableView}
              hideMarkers={tableViewActive}
            />
          </Suspense>
          <CameraRig
            stops={stops}
            progressRef={progressRef}
            progress={progress}
            tableViewActive={tableViewActive}
            selectedTable={selectedTable}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>

      {/* Scrollable walkthrough track */}
      {!tableViewActive && (
        <div
          ref={scrollTrackRef}
          className="scroll-track"
          style={{ height: `${Math.max(3, stops.length) * 85}vh` }}
          aria-hidden="true"
        />
      )}

      {/* Bottom progress & guidance */}
      {!tableViewActive && (
        <div className="explore-hud-bottom">
          <div className="walkthrough-bar">
            <div className="wt-meta">
              <span className="wt-stop">{activeStop?.label}</span>
              <span className="wt-count">
                {activeStopIndex + 1} / {stops.length}
              </span>
            </div>
            <div className="wt-track">
              <div
                className="wt-fill"
                style={{ width: `${Math.round(progress * 100)}%` }}
              />
            </div>
            <div className="wt-dots">
              {stops.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  className={idx === activeStopIndex ? 'active' : ''}
                  onClick={() => jumpToStop(idx)}
                  aria-label={`Jump to ${s.label}`}
                />
              ))}
            </div>
            {activeStop?.id === 'menu' ? (
              <button className="wt-action" onClick={openMenu}>
                Open menu &amp; pre-order
              </button>
            ) : (
              <p className="wt-tip">
                Scroll to walk through · Tap any table marker to sit
              </p>
            )}
          </div>
        </div>
      )}

      <MenuButton />
    </div>
  )
}
