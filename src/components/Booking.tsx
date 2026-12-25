import { useState, useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore, type EventModeId } from '../store/useCafeStore'
import MenuButton from './MenuButton'

export default function Booking() {
  const {
    content,
    booking,
    setBookingField,
    selectedTableId,
    selectTable,
    eventMode,
    setEventMode,
    cart,
    resetBooking,
    setScreen,
  } = useCafeStore(
    useShallow((s) => ({
      content: s.content,
      booking: s.booking,
      setBookingField: s.setBookingField,
      selectedTableId: s.selectedTableId,
      selectTable: s.selectTable,
      eventMode: s.eventMode,
      setEventMode: s.setEventMode,
      cart: s.cart,
      resetBooking: s.resetBooking,
      setScreen: s.setScreen,
    }))
  )

  const tables = content?.tables || []
  const events = content?.events || []

  const [dateErr, setDateErr] = useState('')
  const [timeErr, setTimeErr] = useState('')
  const [guestsErr, setGuestsErr] = useState('')
  const [contactErr, setContactErr] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const table =
    tables.find((t) => t.id === selectedTableId) || tables[0]
  const maxGuests = table ? table.capacity : 6
  const dayKey = booking.date
    ? new Date(`${booking.date}T12:00:00`)
        .toLocaleDateString('en-US', { weekday: 'long' })
        .toLowerCase()
    : ''
  const openClose = dayKey
    ? (content?.hours[dayKey] as [string, string] | undefined)
    : undefined

  // Generate 30-minute slots between open and close for the selected day.
  const slots = useMemo(() => {
    if (!openClose) return []
    const [open, close] = openClose
    const out: string[] = []
    let t = open
    while (t < close) {
      out.push(t)
      const [h, m] = t.split(':').map(Number)
      let nh = h
      let nm = m + 30
      if (nm >= 60) {
        nm = 0
        nh += 1
      }
      t = `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`
    }
    return out
  }, [openClose])

  const validate = () => {
    let ok = true
    if (!booking.date) {
      setDateErr('Pick a date')
      ok = false
    } else {
      setDateErr('')
    }
    if (!booking.time) {
      setTimeErr('Pick a time')
      ok = false
    } else {
      setTimeErr('')
    }
    if (!booking.guests || booking.guests < 1 || booking.guests > maxGuests) {
      setGuestsErr(`Guests must be 1–${maxGuests}`)
      ok = false
    } else {
      setGuestsErr('')
    }
    if (!booking.name || booking.name.trim().length < 2) {
      setContactErr('Enter your name')
      ok = false
    } else if (!booking.phone || booking.phone.trim().length < 6) {
      setContactErr('Enter your phone')
      ok = false
    } else {
      setContactErr('')
    }
    return ok
  }

  const buildMessage = () => {
    const lines: string[] = []
    lines.push('*Cafe booking request*')
    lines.push(`Name: ${booking.name.trim()}`)
    lines.push(`Phone: ${booking.phone.trim()}`)
    lines.push(`Date: ${booking.date}`)
    lines.push(`Time: ${booking.time}`)
    lines.push(`Guests: ${booking.guests}`)
    lines.push(
      `Table: ${table?.label || '[table]'} (capacity ${table?.capacity || '-'})`
    )
    const ev = events.find((e) => e.id === (booking.eventId || eventMode))
    lines.push(`Event mode: ${ev?.label || 'Day'}`)
    if (cart.length > 0) {
      lines.push('Pre-order:')
      cart.forEach((c) =>
        lines.push(`- ${c.name} x${c.qty} · ₹${c.price * c.qty}`)
      )
    } else {
      lines.push('Pre-order: none')
    }
    return encodeURIComponent(lines.join('\n'))
  }

  const openWhatsApp = () => {
    if (!validate()) return
    const whatsapp = (content?.whatsapp || '').replace(/\D/g, '')
    const text = buildMessage()
    window.location.href = `https://wa.me/${whatsapp}?text=${text}`
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="page booking">
        <MenuButton />
        <div className="back-header">
          <button
            className="back-btn"
            onClick={() => {
              resetBooking()
              setScreen('explore')
            }}
          >
            ← Back
          </button>
        </div>
        <h1>Request sent</h1>
        <p>
          Your booking request has been prepared for WhatsApp. The cafe owner
          will confirm it.
        </p>
        <button
          className="request"
          onClick={() => {
            setSubmitted(false)
            resetBooking()
            setScreen('explore')
          }}
        >
          Back to cafe
        </button>
      </div>
    )
  }

  return (
    <div className="page booking">
      <MenuButton />
      <div className="back-header">
        <button className="back-btn" onClick={() => setScreen('explore')}>
          ← Back
        </button>
      </div>
      <h1>Book a table</h1>
      <div className="booking-form">
        <label htmlFor="book-table">Table</label>
        <select
          id="book-table"
          value={table?.id || ''}
          onChange={(e) => {
            const nextId = e.target.value
            selectTable(nextId)
            const nextTable = tables.find((t) => t.id === nextId)
            if (nextTable && booking.guests > nextTable.capacity) {
              setBookingField('guests', nextTable.capacity)
            }
          }}
        >
          {tables.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label} (up to {t.capacity} guests)
            </option>
          ))}
        </select>

        <label htmlFor="book-date">Date</label>
        <input
          id="book-date"
          type="date"
          value={booking.date}
          onChange={(e) => {
            setBookingField('date', e.target.value)
            setBookingField('time', '')
            setDateErr('')
          }}
          min={new Date().toISOString().slice(0, 10)}
        />
        {dateErr && <div className="error">{dateErr}</div>}
        <div className="field-hint">
          {dayKey
            ? `Open ${openClose?.[0] || '—'} to ${openClose?.[1] || '—'} on ${
                dayKey.charAt(0).toUpperCase() + dayKey.slice(1)
              }`
            : 'Pick a date to see opening hours'}
        </div>

        <span className="field-label">Time</span>
        <div className="slot-grid">
          {slots.map((slot) => (
            <button
              key={slot}
              type="button"
              className={booking.time === slot ? 'active' : ''}
              onClick={() => {
                setBookingField('time', slot)
                setTimeErr('')
              }}
            >
              {slot}
            </button>
          ))}
        </div>
        {timeErr && <div className="error">{timeErr}</div>}

        <label htmlFor="book-guests">Guests</label>
        <input
          id="book-guests"
          type="number"
          min="1"
          max={maxGuests}
          value={String(booking.guests || '')}
          onChange={(e) => {
            const val = Math.max(1, Number(e.target.value) || 1)
            setBookingField('guests', val)
            setGuestsErr('')
          }}
        />
        <div className="field-hint">
          Up to {maxGuests} guests at {table?.label || 'the selected table'}
        </div>
        {guestsErr && <div className="error">{guestsErr}</div>}

        <label htmlFor="book-event">Event mode</label>
        <select
          id="book-event"
          value={booking.eventId || eventMode}
          onChange={(e) => {
            const mode = e.target.value as EventModeId
            setEventMode(mode)
          }}
        >
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.label} — {e.description}
            </option>
          ))}
        </select>

        <span className="field-label">Pre-order (from your cart)</span>
        <div className="field-hint">
          {cart.length
            ? `${cart.reduce((a, b) => a + b.qty, 0)} item(s) added`
            : 'Add items from the menu first'}
        </div>

        <label htmlFor="book-name">Your name</label>
        <input
          id="book-name"
          value={booking.name}
          onChange={(e) => setBookingField('name', e.target.value)}
        />

        <label htmlFor="book-phone">Your phone</label>
        <input
          id="book-phone"
          type="tel"
          value={booking.phone}
          onChange={(e) => setBookingField('phone', e.target.value)}
        />

        {contactErr && <div className="error">{contactErr}</div>}

        <div className="summary">
          <p>
            <span className="label">Summary:</span>{' '}
            {booking.date || 'Date TBD'} at {booking.time || 'Time TBD'} ·{' '}
            {booking.guests} guest{booking.guests !== 1 ? 's' : ''} ·{' '}
            {table?.label || 'table'}
          </p>
          {cart.length > 0 && (
            <p>
              <span className="label">Pre-order:</span>{' '}
              {cart.map((c) => `${c.name} x${c.qty}`).join(', ')}
            </p>
          )}
        </div>

        <button
          className="request"
          onClick={openWhatsApp}
          disabled={
            !booking.date || !booking.time || !booking.name || !booking.phone
          }
        >
          Send booking request (WhatsApp)
        </button>
        <p className="note">
          This is a booking request — the cafe owner must confirm it.
        </p>
      </div>
    </div>
  )
}
