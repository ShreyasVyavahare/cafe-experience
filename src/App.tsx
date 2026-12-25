import { useEffect } from 'react'
import { useCafeStore } from './store/useCafeStore'
import cafe from './data/cafe.json'
import Entrance from './components/Entrance'
import Explore from './components/Explore'
import Booking from './components/Booking'
import MenuSheet from './components/MenuSheet'

export default function App() {
  const {
    content,
    screen,
    menuOpen,
    tableViewActive,
    setContent,
    setScreen,
    openMenu,
    closeMenu,
    exitTableView,
  } = useCafeStore((s) => ({
    content: s.content,
    screen: s.screen,
    menuOpen: s.menuOpen,
    tableViewActive: s.tableViewActive,
    setContent: s.setContent,
    setScreen: s.setScreen,
    openMenu: s.openMenu,
    closeMenu: s.closeMenu,
    exitTableView: s.exitTableView,
  }))

  useEffect(() => {
    if (!content) setContent(cafe as never)
  }, [content, setContent])

  // ?menu=1 opens the menu directly (for table QR codes).
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    if (params.get('menu') === '1') {
      openMenu()
    }
  }, [openMenu])

  // Push browser history entries for sub-states so the phone's back button works naturally.
  useEffect(() => {
    if (screen !== 'entrance' || menuOpen || tableViewActive) {
      history.pushState(
        { screen, menuOpen, tableViewActive },
        '',
        menuOpen ? '?menu=1' : location.pathname
      )
    }
  }, [screen, menuOpen, tableViewActive])

  useEffect(() => {
    const onPop = () => {
      const state = useCafeStore.getState()
      if (state.menuOpen) {
        closeMenu()
        return
      }
      if (state.screen === 'booking') {
        setScreen('explore')
        return
      }
      if (state.tableViewActive) {
        exitTableView()
        return
      }
      if (state.screen === 'explore') {
        setScreen('entrance')
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [closeMenu, exitTableView, setScreen])

  return (
    <div className="app" style={{ overflowX: 'hidden' }}>
      {screen === 'entrance' && <Entrance />}
      {screen === 'explore' && <Explore />}
      {screen === 'booking' && <Booking />}
      {menuOpen && <MenuSheet />}
    </div>
  )
}
