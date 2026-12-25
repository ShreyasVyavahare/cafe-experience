import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'
import CafeRoom from './scene/CafeRoom'
import CafeTables from './scene/CafeTables'
import CameraRig, { buildWalkthroughStops } from './scene/CameraRig'
import EventLighting from './scene/EventLighting'
import TablePanorama from './scene/TablePanorama'
import PlacedDishes from './scene/PlacedDishes'
import RoomGalleryFallback from './RoomGalleryFallback'
import MenuButton from './MenuButton'

gsap.registerPlugin(ScrollTrigger)

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas')
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    )
  } catch {
    return false
  }
}

export default function Explore() {
  const {
    content,
    selectedTableId,
    tableViewActive,
    eventMode,
    cart,
    setEventMode,
    enterTableView,
    exitTableView,
    setScreen,
    setWalkthroughProgress,
    openMenu,
  } = useCafeStore(
    useShallow((s) => ({
      content: s.content,
      selectedTableId: s.selectedTableId,
      tableViewActive: s.tableViewActive,
      eventMode: s.eventMode,
      cart: s.cart,
      setEventMode: s.setEventMode,
      enterTableView: s.enterTableView,
      exitTableView: s.exitTableView,
      setScreen: s.setScreen,
      setWalkthroughProgress: s.setWalkthroughProgress,
      openMenu: s.openMenu,
    }))
  )

  const [webglOk] = useState(() => isWebGLSupported())
  const [sceneReady, setSceneReady] = useState(false)
  const tables = content?.tables || []
  const events = content?.events || []
  const stops = useMemo(() => buildWalkthroughStops(tables), [tables])
  const selectedTable = tables.find((t) => t.id === selectedTableId) || null

  const scrollTrackRef = useRef<HTMLDivElement | null>(null)
  const progressRef = useRef(0)
  const [progress, setProgress] = useState(0)
  const [panoUrl, setPanoUrl] = useState<string | null>(null)
  const [reducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  )

  useEffect(() => {
    if (!tableViewActive || !selectedTable) {
      setPanoUrl(null)
      return
    }
    let cancelled = false
    const candidate = `/cafe/tables/${selectedTable.id}.jpg`
    const img = new Image()
    img.onload = () => {
      if (!cancelled) setPanoUrl(candidate)
    }
    img.onerror = () => {
      if (!cancelled) setPanoUrl(null)
    }
    img.src = candidate
    return () => {
      cancelled = true
    }
  }, [tableViewActive, selectedTable])

  useEffect(() => {
    if (!webglOk || tableViewActive) return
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
  }, [webglOk, tableViewActive, reducedMotion, setWalkthroughProgress])

  if (!webglOk) {
    return <RoomGalleryFallback />
  }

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

      {!sceneReady && (
        <div className="scene-loading" role="status">
          Loading 3D cafe…
        </div>
      )}

      <div className="canvas-wrap">
        <Canvas
          dpr={[1, 2]}
          shadows
          frameloop="demand"
          camera={{ position: [0, 1.55, 2.55], fov: 56, near: 0.1, far: 25 }}
          onCreated={() => setSceneReady(true)}
        >
          <color attach="background" args={['#2e231b']} />
          <Suspense fallback={null}>
            {tableViewActive && panoUrl ? (
              <TablePanorama url={panoUrl} />
            ) : (
              <>
                <EventLighting
                  mode={eventMode}
                  tables={tables}
                  selectedTable={selectedTable}
                />
                <CafeRoom />
                <CafeTables
                  onSelectTable={enterTableView}
                  hideMarkers={tableViewActive}
                />
                <PlacedDishes table={selectedTable} cart={cart} />
                <CameraRig
                  stops={stops}
                  progressRef={progressRef}
                  progress={progress}
                  tableViewActive={tableViewActive}
                  selectedTable={selectedTable}
                  reducedMotion={reducedMotion}
                />
              </>
            )}
          </Suspense>
        </Canvas>
      </div>

      {!tableViewActive && (
        <div
          ref={scrollTrackRef}
          className="scroll-track"
          style={{ height: `${Math.max(3, stops.length) * 85}vh` }}
          aria-hidden="true"
        />
      )}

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

      {tableViewActive && selectedTable && (
        <div className="explore-hud-bottom">
          <div className="table-card">
            <div className="tc-head">
              <div>
                <h2>{selectedTable.label}</h2>
                <p className="tc-seats">
                  {selectedTable.capacity} seats
                  {panoUrl ? ' · 360° seated view (drag to look)' : ''}
                </p>
              </div>
              {eventMode !== 'day' && (
                <span className="sample-badge">Sample setup</span>
              )}
            </div>

            <div className="event-pills" role="group" aria-label="Event modes">
              {events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  className={eventMode === ev.id ? 'active' : ''}
                  onClick={() => setEventMode(ev.id)}
                >
                  {ev.label}
                </button>
              ))}
            </div>

            <button
              className="tc-book"
              onClick={() => setScreen('booking')}
            >
              Book this table
            </button>
          </div>
        </div>
      )}

      <MenuButton />
    </div>
  )
}
