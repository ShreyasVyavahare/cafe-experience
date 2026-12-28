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
        <div className="menu-handle" aria-hidden="true" />
        <header className="menu-header">
          <div className="menu-brand">
            <span className="menu-brand-accent" aria-hidden="true">☕</span>
            <h2>Menu</h2>
          </div>
          <button
            className="close-btn"
            onClick={closeMenu}
            aria-label="Close menu"
          >
            ✕
          </button>
        </header>
        <div className="menu-tabs">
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
        <div className="dish-grid">
          {items.map((dish) => {
            const inCart = cart.find((c) => c.dishId === dish.id)
            const hasPhoto = Boolean(dish.photo)
            const priceShown = dish.price > 0 ? `₹${dish.price}` : 'Market price'
            return (
              <div key={dish.id} className="dish-card">
                <div className="dish-photo-wrap">
                  {hasPhoto ? (
                    <img
                      src={dish.photo as string}
                      alt={dish.name}
                      loading="lazy"
                      className="dish-photo"
                    />
                  ) : (
                    <div className="dish-photo-placeholder">
                      <span className="photo-icon">🍽️</span>
                      <span className="photo-label">Photo coming soon</span>
                    </div>
                  )}
                  <span className="dish-view3d" onClick={(e) => {
                    e.stopPropagation()
                    setActiveDish3d(dish)
                  }}>
                    360° view
                  </span>
                </div>
                <div className="dish-info">
                  <div className="dish-name-row">
                    <span className="dish-name">{dish.name}</span>
                    <span className="dish-price">{priceShown}</span>
                  </div>
                  <p className="dish-desc">
                    Freshly prepared {dish.category.toLowerCase()}
                  </p>
                  {inCart ? (
                    <div className="dish-qty">
                      <button
                        type="button"
                        aria-label={`Remove one ${dish.name}`}
                        onClick={() => {
                          setQty(dish.id, inCart.qty - 1)
                          play('click')
                        }}
                      >
                        −
                      </button>
                      <span>{inCart.qty}</span>
                      <button
                        type="button"
                        aria-label={`Add one ${dish.name}`}
                        onClick={() => {
                          setQty(dish.id, inCart.qty + 1)
                          play('click')
                        }}
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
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
              </div>
            )
          })}
          {items.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">📭</span>
              <p className="empty-title">No dishes yet</p>
              <p className="empty-sub">This category is being updated.</p>
            </div>
          )}
        </div>
        {cartQty > 0 && (
          <div className="cart-footer">
            <div className="cart-summary">
              <span className="cart-label">Cart</span>
              <span className="cart-value">
                {cartQty} item{cartQty > 1 ? 's' : ''} ·
                {cartTotal > 0 ? `₹${cartTotal}` : 'prices pending'}
              </span>
            </div>
            <button
              className="book-cart"
              onClick={() => {
                closeMenu()
                setScreen('booking')
              }}
            >
              Pre-order & book
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
