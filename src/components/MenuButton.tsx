import { useCafeStore } from '../store/useCafeStore'

export default function MenuButton() {
  const { menuOpen, toggleMenu } = useCafeStore((s) => ({
    menuOpen: s.menuOpen,
    toggleMenu: s.toggleMenu,
  }))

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
