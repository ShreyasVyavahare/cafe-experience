import { useEffect } from 'react'
import { useCafeStore } from './store/useCafeStore'
import cafe from './data/cafe.json'
import Entrance from './components/Entrance'
import Home from './components/Home'
import Booking from './components/Booking'
import MenuSheet from './components/MenuSheet'

export default function App() {
  const { content, screen, menuOpen, setContent } = useCafeStore((s) => ({
    content: s.content,
    screen: s.screen,
    menuOpen: s.menuOpen,
    setContent: s.setContent,
  }))

  // Load cafe content once (placeholders until the owner fills in real data).
  useEffect(() => {
    if (!content) setContent(cafe as never)
  }, [content, setContent])

  // A link with ?menu=1 opens the menu directly (for table QR codes).
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('menu') === '1') {
      // openMenu is handled via state; just ensure menu opens on mount
      const store = useCafeStore.getState()
      store.openMenu()
    }
  }, [])

  // Phone back button: close menu, or go back one screen.
  useEffect(() => {
    const onPop = (_e: PopStateEvent) => {
      if (menuOpen) {
        useCafeStore.getState().closeMenu()
        return
      }
      if (screen === 'booking' || screen === 'home') {
        useCafeStore.getState().setScreen('entrance')
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [menuOpen, screen])

  return (
    <div className="app" style={{ overflowX: 'hidden' }}>
      {screen === 'entrance' && <Entrance />}
      {screen === 'home' && <Home />}
      {screen === 'booking' && <Booking />}
      {menuOpen && <MenuSheet />}
    </div>
  )
}
