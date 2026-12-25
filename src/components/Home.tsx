import { useCafeStore } from '../store/useCafeStore'
import MenuButton from './MenuButton'

export default function Home() {
  const { content, setScreen, openMenu } = useCafeStore((s) => ({
    content: s.content,
    setScreen: s.setScreen,
    openMenu: s.openMenu,
  }))

  const name = content?.name || '[CAFE NAME]'

  return (
    <div className="page home">
      <MenuButton />
      <div className="actions">
        <h1>{name}</h1>
        <p>Pick a table, pre-order and book.</p>
        <button className="primary" onClick={() => setScreen('booking')}>
          Book a table
        </button>
        <button onClick={() => { openMenu() }}>
          View menu
        </button>
      </div>
    </div>
  )
}
