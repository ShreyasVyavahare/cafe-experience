import { useState } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useCafeStore } from '../store/useCafeStore'
import { useSound } from './scene/useSound'

export default function MenuSheet() {
  const {
    menuOpen,
    content,
    cart,
    closeMenu,
    addToCart,
    setQty,
    setScreen,
    setActiveDish3d,
  } = useCafeStore(
    useShallow((s) => ({
      menuOpen: s.menuOpen,
      content: s.content,
      cart: s.cart,
      closeMenu: s.closeMenu,
      addToCart: s.addToCart,
      setQty: s.setQty,
      setScreen: s.setScreen,
      setActiveDish3d: s.setActiveDish3d,
    }))
  )

  const categories =
    content?.menu
      .map((d) => d.category)
      .filter((c, i, arr) => arr.indexOf(c) === i) || []
  const [activeCat, setActiveCat] = useState<string>(categories[0] || '')

  const effectiveCat = activeCat || categories[0] || ''
  const items = (content?.menu || []).filter((d) => d.category === effectiveCat)

  const cartTotal = cart.reduce((a, b) => a + b.price * b.qty, 0)
  const cartQty = cart.reduce((a, b) => a + b.qty, 0)
  const { play } = useSound()

  if (!menuOpen) return null

  return (
    <div className="menu-overlay" onClick={closeMenu}>
      <div
        className="menu-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Cafe menu"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="handle" aria-hidden="true" />
        <header>
          <h2>Menu</h2>
          <button
            className="close-btn"
            onClick={closeMenu}
            aria-label="Close menu"
          >
            ✕
          </button>
        </header>
        <div className="tabs">
          {categories.map((cat) => (
            <button
              key={cat}
              className={effectiveCat === cat ? 'active' : ''}
              onClick={() => setActiveCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="dish-list">
          {items.map((dish) => {
            const inCart = cart.find((c) => c.dishId === dish.id)
            return (
              <div key={dish.id} className="dish-row">
                <div className="dish-photo">
                  {dish.photo ? (
                    <img src={dish.photo} alt={dish.name} loading="lazy" />
                  ) : (
                    `[photo missing]`
                  )}
                </div>
                <div className="dish-info">
                  <div className="dish-name">{dish.name}</div>
                  <div className="dish-price">
                    {dish.price > 0 ? `₹${dish.price}` : '[price missing]'}
                  </div>
                  <button
                    className="dish-3d-btn"
                    onClick={() => setActiveDish3d(dish)}
                  >
                    360° 3D view
                  </button>
                </div>
                {inCart ? (
                  <div className="dish-qty">
                    <button
                      aria-label={`Remove one ${dish.name}`}
                      onClick={() => setQty(dish.id, inCart.qty - 1)}
                    >
                      −
                    </button>
                    <span>{inCart.qty}</span>
                    <button
                      aria-label={`Add one ${dish.name}`}
                      onClick={() => setQty(dish.id, inCart.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    className="dish-add"
                    onClick={() => {
                      addToCart(dish)
                      play('pop')
                    }}
                  >
                    Add
                  </button>
                )}
              </div>
            )
          })}
          {items.length === 0 && (
            <p className="empty-cat">No dishes in this category yet.</p>
          )}
        </div>
        {cartQty > 0 && (
          <div className="cart-summary">
            <div>
              Cart: {cartQty} item{cartQty > 1 ? 's' : ''} ·{' '}
              {cartTotal > 0 ? `₹${cartTotal}` : '[prices pending]'}
            </div>
            <button
              className="book-cart"
              onClick={() => {
                closeMenu()
                setScreen('booking')
              }}
            >
              Pre-order &amp; book
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
