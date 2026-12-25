import { useEffect, useState } from 'react'
import { useCafeStore } from '../store/useCafeStore'

export default function MenuSheet() {
  const { menuOpen, content, cart, closeMenu, toggleMenu, addToCart, setScreen } =
    useCafeStore((s) => ({
      menuOpen: s.menuOpen,
      content: s.content,
      cart: s.cart,
      closeMenu: s.closeMenu,
      toggleMenu: s.toggleMenu,
      addToCart: s.addToCart,
      setScreen: s.setScreen,
    }))

  const categories =
    content?.menu
      .map((d) => d.category)
      .filter((c, i, arr) => arr.indexOf(c) === i) || []
  const [activeCat, setActiveCat] = useState<string>(categories[0] || '')

  const items = (content?.menu || []).filter((d) => d.category === activeCat)

  const cartTotal = cart.reduce((a, b) => a + b.price * b.qty, 0)
  const cartQty = cart.reduce((a, b) => a + b.qty, 0)

  // When the sheet opens, push history so the phone's back button closes it.
  useEffect(() => {
    if (!menuOpen) return
    history.pushState({ menu: 1 }, '', location.pathname + '?menu=1')
    const onPop = (e: PopStateEvent) => {
      if (e.state?.menu !== 1) {
        closeMenu()
      }
    }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      try {
        history.replaceState({}, '', location.pathname)
      } catch {
        // ignore
      }
    }
  }, [menuOpen, closeMenu])

  if (!menuOpen) return null

  return (
    <div className="menu-overlay" onClick={closeMenu}>
      <div className="menu-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="handle" aria-hidden="true" />
        <header>
          <h2>Menu</h2>
          <button className="close-btn" onClick={closeMenu} aria-label="Close menu">
            ✕
          </button>
        </header>
        <div className="tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              className={activeCat === cat ? 'active' : ''}
              onClick={() => setActiveCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="dish-list">
          {items.map((dish) => (
            <div key={dish.id} className="dish-row">
              <div className="dish-photo">
                {dish.photo ? (
                  <img src={dish.photo} alt={dish.name} />
                ) : (
                  `[photo missing]`
                )}
              </div>
              <div className="dish-info">
                <div className="dish-name">{dish.name}</div>
                <div className="dish-price">
                  {dish.price > 0 ? `₹${dish.price}` : '[price missing]'}
                </div>
              </div>
              <button
                className="dish-add"
                onClick={() => {
                  addToCart(dish)
                  toggleMenu()
                }}
              >
                Add
              </button>
            </div>
          ))}
          {items.length === 0 && (
            <p style={{ color: '#9a8778', fontSize: 14, textAlign: 'center', marginTop: 20 }}>
              No dishes in this category yet.
            </p>
          )}
        </div>
        {cartQty > 0 && (
          <div className="cart-summary">
            <div>Cart: {cartQty} item{cartQty > 1 ? 's' : ''} · ₹{cartTotal}</div>
            <button className="book-cart" onClick={() => { toggleMenu(); setScreen('booking') }}>
              Pre-order & book
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
