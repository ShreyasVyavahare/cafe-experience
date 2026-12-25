import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'
import MenuButton from './MenuButton'

const ROOM_PHOTOS = [
  { src: '/cafe/room/front.jpg', label: 'Espresso bar & pastry counter' },
  { src: '/cafe/room/left.jpg', label: 'Banquette seating' },
  { src: '/cafe/room/right.jpg', label: 'Window tables' },
  { src: '/cafe/room/back.jpg', label: 'Entrance' },
]

export default function RoomGalleryFallback() {
  const {
    content,
    selectedTableId,
    selectTable,
    eventMode,
    setEventMode,
    setScreen,
  } = useCafeStore(
    useShallow((s) => ({
      content: s.content,
      selectedTableId: s.selectedTableId,
      selectTable: s.selectTable,
      eventMode: s.eventMode,
      setEventMode: s.setEventMode,
      setScreen: s.setScreen,
    }))
  )

  const tables = content?.tables || []
  const events = content?.events || []
  const activeTableId = selectedTableId || tables[0]?.id || null

  return (
    <div className="page gallery-fallback">
      <div className="back-header">
        <button className="back-btn" onClick={() => setScreen('entrance')}>
          ← Entrance
        </button>
      </div>

      <div className="gf-inner">
        <h1>{content?.name || '[CAFE NAME]'}</h1>
        <p className="gf-sub">
          3D view is unavailable on this device — explore our cafe photos and
          pick a table below.
        </p>

        <div className="gf-photos">
          {ROOM_PHOTOS.map((p) => (
            <figure key={p.src} className="gf-photo">
              <img src={p.src} alt={p.label} loading="lazy" />
              <figcaption>{p.label}</figcaption>
            </figure>
          ))}
        </div>

        <h2>Pick a table</h2>
        <div className="event-pills">
          {tables.map((t) => (
            <button
              key={t.id}
              type="button"
              className={activeTableId === t.id ? 'active' : ''}
              onClick={() => selectTable(t.id)}
            >
              {t.label} ({t.capacity})
            </button>
          ))}
        </div>

        <h2>Event mode</h2>
        <div className="event-pills">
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
          onClick={() => {
            if (activeTableId) selectTable(activeTableId)
            setScreen('booking')
          }}
        >
          Book this table
        </button>
      </div>

      <MenuButton />
    </div>
  )
}
