import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'
import { useSound } from './scene/useSound'

export default function SoundToggle() {
  const { soundEnabled, toggleSound } = useCafeStore(
    useShallow((s) => ({
      soundEnabled: s.soundEnabled,
      toggleSound: s.toggleSound,
    }))
  )
  const { play } = useSound()

  return (
    <button
      className="sound-toggle"
      onClick={() => {
        toggleSound()
        play('click')
      }}
      aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
      title={soundEnabled ? 'Sound on' : 'Sound off'}
    >
      {soundEnabled ? '♪' : '♪̶'}
    </button>
  )
}
