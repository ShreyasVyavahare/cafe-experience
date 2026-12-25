import { useEffect, useState, useMemo } from 'react'
import { useCafeStore } from '../store/useCafeStore'
import MenuButton from './MenuButton'

export default function Booking() {
  const {
    content,
    booking,
    setBookingField,
    selectedTableId,
    cart,
    resetBooking,
    setScreen,
  } = useCafeStore((s) => ({
    content: s.content,
    booking: s.booking,
    setBookingField: s.setBookingField,
    selectedTableId: s.selectedTableId,
    cart: s.cart,
    resetBooking: s.resetBooking,
    setScreen: s.setScreen,
  }))

  const tables = content?.tables || []
  const events = content?.events || []

  const [dateErr, setDateErr] = useState('')
  const [timeErr, setTimeErr] = useState('')
  const [guestsErr, setGuestsErr] = useState('')
  const [contactErr, setContactErr] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const table = tables.find((t: { id: string }) => t.id === selectedTableId) || tables[0]
  const maxGuests = table ? table.capacity : 6
  const dayKey = booking.date ? new Date(booking.date).toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase() : ''
  const openClose = dayKey ? (content?.hours[dayKey] as [string, string] | undefined) : undefined

  // Generate 30-minute slots between open and close for the selected day.
  const slots = useMemo(() => {
    if (!openClose) return []
    const [open, close] = openClose
    const out: string[] = []
    let t = open
    while (t < close) {
      out.push(t)
      const [h, m] = t.split(':').map(Number)
      let nh = h, nm = m + 30
      if (nm >= 60) { nm = 0; nh += 1 }
      t = `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`
    }
    return out
  }, [openClose])

  const validate = () => {
    let ok = true
    if (!booking.date) { setDateErr('Pick a date'); ok = false } else { setDateErr('') }
    if (!booking.time) { setTimeErr('Pick a time'); ok = false } else { setTimeErr('') }
    if (!booking.guests || booking.guests < 1 || booking.guests > maxGuests) {
      setGuestsErr(`Guests must be 1–${maxGuests}`)
      ok = false
    } else { setGuestsErr('') }
    if (!booking.name || booking.name.trim().length < 2) { setContactErr('Enter your name'); ok = false }
    else if (!booking.phone || booking.phone.trim().length < 6) { setContactErr('Enter your phone'); ok = false }
    else { setContactErr('') }
    return ok
  }

  const buildMessage = () => {
    const lines: string[] = []
    lines.push('*Cafe booking request*')
    lines.push(`Name: ${booking.name}`)
    lines.push(`Phone: ${booking.phone}`)
    lines.push(`Date: ${booking.date}`)
    lines.push(`Time: ${booking.time}`)
    lines.push(`Guests: ${booking.guests}`)
    lines.push(`Table: ${table?.label || '[table]'} (capacity ${table?.capacity || '-'})`)
    const ev = events?.find((e) => e.id === booking.eventId)
    lines.push(`Event mode: ${ev?.label || 'Day'}`)
    if (cart.length > 0) {
      lines.push('Pre-order:')
      cart.forEach((c) => lines.push(`- ${c.name} x${c.qty} · ₹${c.price * c.qty}`))
    } else {
      lines.push('Pre-order: none')
    }
    return lines.join('%0A')
  }

  const openWhatsApp = () => {
    if (!validate()) return
    const whatsapp = (content?.whatsapp || '').replace(/\D/g, '')
    const text = buildMessage()
    window.location.href = `https://wa.me/${whatsapp}?text=${text}`
    setSubmitted(true)
  }

  // On entry, push history so the phone's back button returns home.
  useEffect(() => {
    history.pushState({ screen: 'booking' }, '', location.pathname + '?book=1')
    const onPop = (e: PopStateEvent) => {
      if (e.state?.screen !== 'booking') setScreen('home')
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [setScreen])

  if (submitted) {
    return (
      <div className="page booking">
        <MenuButton />
        <div className="back-header">
          <button className="back-btn" onClick={() => { resetBooking(); setScreen('home') }}>← Back</button>
        </div>
        <h1>Request sent</h1>
        <p>Your booking request has been prepared for WhatsApp. The cafe owner will confirm it.</p>
        <button className="request" onClick={() => { setSubmitted(false); resetBooking(); setScreen('home') }}>
          Back home
        </button>
      </div>
    )
  }

  return (
    <div className="page booking">
      <MenuButton />
      <div className="back-header">
        <button className="back-btn" onClick={() => { resetBooking(); setScreen('home') }}>← Back</button>
      </div>
      <h1>Book a table</h1>
      <div className="booking-form">
        <label>Date</label>
        <input
          type="date"
          value={booking.date}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBookingField('date', e.target.value)}
          min={new Date().toISOString().slice(0, 10)}
        />
        {dateErr && <div className="error">{dateErr}</div>}
        <div className="field-hint">Open {openClose?.[0] || '—'} to {openClose?.[1] || '—'} on {dayKey.charAt(0).toUpperCase() + dayKey.slice(1)}</div>

        <label>Time</label>
        <div className="slot-grid">
          {slots.map((slot) => (
            <button
              key={slot}
              className={booking.time === slot ? 'active' : ''}
              onClick={() => { setBookingField('time', slot); setTimeErr('') }}
            >
              {slot}
            </button>
          ))}
        </div>
        {timeErr && <div className="error">{timeErr}</div>}

        <label>Guests</label>
        <input
          type="number"
          min="1"
          max={maxGuests}
          value={String(booking.guests || '')}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBookingField('guests', Number(e.target.value) || 1)}
        />
        <div className="field-hint">Up to {maxGuests} guests at {table?.label || 'the selected table'}</div>
        {guestsErr && <div className="error">{guestsErr}</div>}

        <label>Event mode</label>
        <select
          value={booking.eventId || ''}
          onChange={(e) => setBookingField('eventId', e.target.value || null)}
        >
          <option value="">None</option>
          {events?.map((e) => (
            <option key={e.id} value={e.id}>{e.label}</option>
          ))}
        </select>

        <label>Pre-order (from your cart)</label>
        <div className="field-hint">{cart.length ? `${cart.reduce((a, b) => a + b.qty, 0)} item(s) added` : 'Add items from the menu first'}</div>

        <label>Your name</label>
        <input value={booking.name} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBookingField('name', e.target.value)} />

        <label>Your phone</label>
        <input type="tel" value={booking.phone} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBookingField('phone', e.target.value)} />

        {contactErr && <div className="error">{contactErr}</div>}

        <div className="summary">
          <p><span className="label">Summary:</span> {booking.date} at {booking.time} · {booking.guests} guest{booking.guests !== 1 ? 's' : ''} · {table?.label || 'table'}</p>
          {cart.length > 0 && <p><span className="label">Pre-order:</span> {cart.map((c) => `${c.name} x${c.qty}`).join(', ')}</p>}
        </div>

        <button className="request" onClick={openWhatsApp} disabled={!booking.date || !booking.time || !booking.name || !booking.phone}>
          Send booking request (WhatsApp)
        </button>
        <p className="note">This is a booking request — the cafe owner must confirm it.</p>
      </div>
    </div>
  )
}
