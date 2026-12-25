import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useCafeStore } from '../store/useCafeStore'
import CafeRoom from './scene/CafeRoom'
import CafeTables from './scene/CafeTables'
import CameraRig, { buildWalkthroughStops } from './scene/CameraRig'
import EventLighting from './scene/EventLighting'
import TablePanorama from './scene/TablePanorama'
import MenuButton from './MenuButton'

gsap.registerPlugin(ScrollTrigger)

export default function Explore() {
  const {
    content,
    selectedTableId,
    tableViewActive,
    eventMode,
    setEventMode,
    enterTableView,
    exitTableView,
    setScreen,
    setWalkthroughProgress,
    openMenu,
  } = useCafeStore((s) => ({
    content: s.content,
    selectedTableId: s.selectedTableId,
    tableViewActive: s.tableViewActive,
    eventMode: s.eventMode,
    setEventMode: s.setEventMode,
    enterTableView: s.enterTableView,
    exitTableView: s.exitTableView,
    setScreen: s.setScreen,
    setWalkthroughProgress: s.setWalkthroughProgress,
    openMenu: s.openMenu,
  }))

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

  // Check if the selected table has an optional seated 360 photo (/cafe/tables/<id>.jpg).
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

      {/* Scrollable walkthrough track */}
      {!tableViewActive && (
        <div
          ref={scrollTrackRef}
          className="scroll-track"
          style={{ height: `${Math.max(3, stops.length) * 85}vh` }}
          aria-hidden="true"
        />
      )}

      {/* Walkthrough bottom bar */}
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

      {/* Table view bottom card */}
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
