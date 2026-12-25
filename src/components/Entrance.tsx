import { useEffect, useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'
import MenuButton from './MenuButton'

const HINTS = [
  'Scroll to walk through the cafe.',
  'Tap a table to see seats and book it.',
  'Open the menu to pre-order dishes.',
]

export default function Entrance() {
  const { content, setScreen } = useCafeStore(
    useShallow((s) => ({
      content: s.content,
      setScreen: s.setScreen,
    }))
  )

  const [step, setStep] = useState(0)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('cafe:hints') === '1') setDismissed(true)
  }, [])

  const dismiss = () => {
    setDismissed(true)
    localStorage.setItem('cafe:hints', '1')
  }

  const name = content?.name || '[CAFE NAME]'
  const oneLine = content?.oneLine || '[One-line tagline]'

  return (
    <div className="page entrance">
      <MenuButton />
      <div className="content">
        <h1>{name}</h1>
        <p className="oneLine">{oneLine}</p>
        <button className="walkin" onClick={() => setScreen('explore')}>
          Walk in
        </button>
        <p className="hint">Scroll to walk through</p>
      </div>
      {!dismissed && (
        <div className="hint">
          <span>Step {step + 1} of 3 · {HINTS[step]}</span>
          <button onClick={() => setStep((s) => (s + 1) % HINTS.length)}>
            Next
          </button>
          <button className="skip" onClick={dismiss}>
            Skip
          </button>
        </div>
      )}
    </div>
  )
}
