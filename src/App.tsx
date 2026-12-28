import { lazy, Suspense, useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from './store/useCafeStore'
import cafe from './data/cafe.json'
import Entrance from './components/Entrance'
import Booking from './components/Booking'
import MenuSheet from './components/MenuSheet'

const Explore = lazy(() => import('./components/Explore'))
const Dish3DModal = lazy(() => import('./components/Dish3DModal'))

export default function App() {
  const {
    content,
    screen,
    menuOpen,
    tableViewActive,
    activeDish3d,
    setContent,
    setScreen,
    openMenu,
    closeMenu,
    exitTableView,
    selectTable,
  } = useCafeStore(
    useShallow((s) => ({
      content: s.content,
      screen: s.screen,
      menuOpen: s.menuOpen,
      tableViewActive: s.tableViewActive,
      activeDish3d: s.activeDish3d,
      setContent: s.setContent,
      setScreen: s.setScreen,
      openMenu: s.openMenu,
      closeMenu: s.closeMenu,
      exitTableView: s.exitTableView,
      selectTable: s.selectTable,
    }))
  )

  useEffect(() => {
    if (!content) setContent(cafe as never)
  }, [content, setContent])

  // ?menu=1 opens the menu directly (for table QR codes).
  // ?table=<id> opens Explore and selects that table (for table tent cards).
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const tableId = params.get('table')
    if (tableId && content?.tables.some((t) => t.id === tableId)) {
      selectTable(tableId)
      setScreen('explore')
    } else if (params.get('menu') === '1') {
      openMenu()
    }
  }, [openMenu, selectTable, setScreen, content])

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
      {screen === 'explore' && (
        <Suspense
          fallback={
            <div className="scene-loading" role="status">
              Loading 3D cafe…
            </div>
          }
        >
          <Explore />
        </Suspense>
      )}
      {screen === 'booking' && <Booking />}
      {menuOpen && <MenuSheet />}
      {activeDish3d && (
        <Suspense fallback={null}>
          <Dish3DModal />
        </Suspense>
      )}
    </div>
  )
}
