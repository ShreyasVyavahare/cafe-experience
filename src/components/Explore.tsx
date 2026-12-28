import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'
import CafeRoom from './scene/CafeRoom'
import CafeTables from './scene/CafeTables'
import CafeTrees from './scene/CafeTrees'
import CameraRig, { buildWalkthroughStops } from './scene/CameraRig'
import EventLighting from './scene/EventLighting'
import TablePanorama from './scene/TablePanorama'
import PlacedDishes from './scene/PlacedDishes'
import RoomGalleryFallback from './RoomGalleryFallback'
import MenuButton from './MenuButton'
import { MouseProvider } from './scene/useMouseTracker'
import SoundToggle from './SoundToggle'
import { useSound } from './scene/useSound'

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
    addToCart,
    setQty,
    setActiveDish3d,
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
      addToCart: s.addToCart,
      setQty: s.setQty,
      setActiveDish3d: s.setActiveDish3d,
      openMenu: s.openMenu,
    }))
  )

  const [webglOk] = useState(() => isWebGLSupported())
  const [sceneReady, setSceneReady] = useState(false)
  const [freeLook, setFreeLook] = useState(false)
  const tables = content?.tables || []
  const events = content?.events || []
  const menu = content?.menu || []
  const stops = useMemo(() => buildWalkthroughStops(tables), [tables])
  const selectedTable = tables.find((t) => t.id === selectedTableId) || null

  const scrollTrackRef = useRef<HTMLDivElement | null>(null)
  const progressRef = useRef(0)
  const [progress, setProgress] = useState(0)
  const [panoUrl, setPanoUrl] = useState<string | null>(null)
  const { play } = useSound()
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

  // Native passive scroll listener for zero-lag mobile scrolling
  useEffect(() => {
    if (!webglOk || tableViewActive || freeLook) return
    const onScroll = () => {
      const track = scrollTrackRef.current
      if (!track) return
      const maxScroll = Math.max(1, track.scrollHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      progressRef.current = p
      setProgress(p)
      setWalkthroughProgress(p)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [webglOk, tableViewActive, freeLook, setWalkthroughProgress])

  if (!webglOk) {
    return <RoomGalleryFallback />
  }

  const activeStopIndex = Math.min(
    stops.length - 1,
    Math.round(progress * (stops.length - 1))
  )
  const activeStop = stops[activeStopIndex]

  const jumpToStop = (index: number) => {
    setFreeLook(false)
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
      {!reducedMotion && <div className="explore-vignette" aria-hidden="true" />}
      <div className="explore-hud-top">
        <button
          className="hud-pill glass"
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

        {!tableViewActive ? (
          <div className="mode-toggle glass" role="group" aria-label="Explore mode">
            <button
              type="button"
              className={!freeLook ? 'active' : ''}
              onClick={() => setFreeLook(false)}
            >
              Walkthrough
            </button>
            <button
              type="button"
              className={freeLook ? 'active' : ''}
              onClick={() => setFreeLook(true)}
            >
              360° Look
            </button>
          </div>
        ) : (
          <div className="hud-title glass">{selectedTable?.label}</div>
        )}

        <SoundToggle />

        <button
          className="hud-pill primary"
          onClick={() => setScreen('booking')}
        >
          Book
        </button>
      </div>

      {!sceneReady && (
        <div className="scene-loading glass" role="status">
          Loading 3D cafe…
        </div>
      )}

      <div className="canvas-wrap">
        <Canvas
          dpr={[1, 2]}
          shadows
          camera={{ position: [0, 1.55, 2.55], fov: 56, near: 0.1, far: 25 }}
          onCreated={() => setSceneReady(true)}
        >
          <MouseProvider>
            <color attach="background" args={['#241b14']} />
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
                  <CafeTrees />
                  <CafeTables
                    onSelectTable={(id) => {
                      setFreeLook(false)
                      enterTableView(id)
                    }}
                    hideMarkers={tableViewActive}
                  />
                  <PlacedDishes table={selectedTable} cart={cart} />
                  <CameraRig
                    stops={stops}
                    progressRef={progressRef}
                    tableViewActive={tableViewActive}
                    freeLook={freeLook}
                    selectedTable={selectedTable}
                    reducedMotion={reducedMotion}
                  />
                </>
              )}
            </Suspense>
          </MouseProvider>
        </Canvas>
      </div>

      {!tableViewActive && !freeLook && (
        <div
          ref={scrollTrackRef}
          className="scroll-track"
          style={{ height: `${Math.max(3, stops.length) * 75}vh` }}
          aria-hidden="true"
        />
      )}

      {!tableViewActive && (
        <div className="explore-hud-bottom">
          <div className="walkthrough-bar glass-dark">
            <div className="wt-meta">
              <span className="wt-stop">
                {freeLook ? '360° Free Explore' : activeStop?.label}
              </span>
              <span className="wt-count">
                {freeLook
                  ? 'Drag to look · Tap a table'
                  : `${activeStopIndex + 1} / ${stops.length}`}
              </span>
            </div>
            {!freeLook && (
              <>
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
              </>
            )}
            <div className="quick-tables" aria-label="Quick select table">
              {tables.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={selectedTableId === t.id ? 'active' : ''}
                  onClick={() => {
                    setFreeLook(false)
                    enterTableView(t.id)
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {activeStop?.id === 'menu' && !freeLook ? (
              <button className="wt-action" onClick={openMenu}>
                Open full menu
              </button>
            ) : (
              <p className="wt-tip">
                {freeLook
                  ? 'Swipe 360° to explore · Tap any table above or in 3D'
                  : 'Scroll smoothly or tap a table chip to sit'}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Table simulation HUD with visible live menu strip */}
      {tableViewActive && selectedTable && (
        <div className="explore-hud-bottom table-hud">
          <div className="table-card glass">
            <div className="tc-head">
              <div>
                <h2>{selectedTable.label}</h2>
                <p className="tc-seats">
                  {selectedTable.capacity} seats · Drag 360° around table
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

            <div className="table-menu-strip" aria-label="Add dishes to table">
              {menu.map((dish) => {
                const inCart = cart.find((c) => c.dishId === dish.id)
                return (
                  <div
                    key={dish.id}
                    className={`tms-card ${inCart ? 'in-cart' : ''}`}
                  >
                    <div
                      className="tms-thumb"
                      onClick={() => setActiveDish3d(dish)}
                      title="Tap for 360° dish view"
                    >
                      {dish.photo && (
                        <img src={dish.photo} alt={dish.name} loading="lazy" />
                      )}
                      <span className="tms-360">360°</span>
                    </div>
                    <div className="tms-name">{dish.name}</div>
                    {inCart ? (
                      <div className="tms-qty">
                        <button
                          type="button"
                          onClick={() => setQty(dish.id, inCart.qty - 1)}
                          aria-label={`Remove ${dish.name}`}
                        >
                          −
                        </button>
                        <span>{inCart.qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty(dish.id, inCart.qty + 1)}
                          aria-label={`Add ${dish.name}`}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="tms-add"
                        onClick={() => {
                          addToCart(dish)
                          play('place')
                        }}
                      >
                        + Place
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            <button
              className="tc-book"
              onClick={() => setScreen('booking')}
            >
              Book this table{cart.length > 0 ? ` (${cart.reduce((a, b) => a + b.qty, 0)} items)` : ''}
            </button>
          </div>
        </div>
      )}

      <MenuButton />
    </div>
  )
}
