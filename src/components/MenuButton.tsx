import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'

export default function MenuButton() {
  const { menuOpen, toggleMenu } = useCafeStore(
    useShallow((s) => ({
      menuOpen: s.menuOpen,
      toggleMenu: s.toggleMenu,
    }))
  )

  return (
    <button
      className={`menu-float ${menuOpen ? 'open' : ''}`}
      onClick={toggleMenu}
      aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={menuOpen}
    >
      {menuOpen ? '✕' : '☰'}
    </button>
  )
}
