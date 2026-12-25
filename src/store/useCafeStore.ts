import { create } from 'zustand'

export type Screen = 'entrance' | 'home' | 'booking'

export interface Dish {
  id: string
  category: string
  name: string
  price: number
  photo: string | null
}

export interface Table {
  id: string
  label: string
  capacity: number
}

export interface EventMode {
  id: string
  label: string
  description: string
}

export interface CafeContent {
  name: string
  oneLine: string
  whatsapp: string
  hours: Record<string, [string, string]>
  tables: Table[]
  menu: Dish[]
  events: EventMode[]
}

export interface CartItem {
  dishId: string
  name: string
  price: number
  qty: number
}

export interface BookingForm {
  date: string
  time: string
  guests: number
  eventId: string | null
  preOrder: string[]
  name: string
  phone: string
}

interface CafeState {
  content: CafeContent | null
  screen: Screen
  menuOpen: boolean
  selectedTableId: string | null
  cart: CartItem[]
  booking: BookingForm
  setContent: (c: CafeContent) => void
  setScreen: (s: Screen) => void
  openMenu: () => void
  closeMenu: () => void
  toggleMenu: () => void
  selectTable: (id: string | null) => void
  addToCart: (dish: Dish) => void
  removeFromCart: (dishId: string) => void
  setQty: (dishId: string, qty: number) => void
  setBookingField: (k: keyof BookingForm, v: string | number | null | string[]) => void
  resetBooking: () => void
}

export const useCafeStore = create<CafeState>((set) => ({
  content: null,
  screen: 'entrance',
  menuOpen: false,
  selectedTableId: null,
  cart: [],
  booking: {
    date: '',
    time: '',
    guests: 1,
    eventId: null,
    preOrder: [],
    name: '',
    phone: '',
  },
  setContent: (c) => set({ content: c }),
  setScreen: (s) => set({ screen: s }),
  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),
  selectTable: (id) => set({ selectedTableId: id }),
  addToCart: (dish) =>
    set((s) => {
      const existing = s.cart.find((i) => i.dishId === dish.id)
      if (existing) {
        return {
          cart: s.cart.map((i) =>
            i.dishId === dish.id ? { ...i, qty: i.qty + 1 } : i
          ),
        }
      }
      return {
        cart: [
          ...s.cart,
          { dishId: dish.id, name: dish.name, price: dish.price, qty: 1 },
        ],
      }
    }),
  removeFromCart: (dishId) =>
    set((s) => ({ cart: s.cart.filter((i) => i.dishId !== dishId) })),
  setQty: (dishId, qty) =>
    set((s) => {
      const next = s.cart.map((i) =>
        i.dishId === dishId ? { ...i, qty: Math.max(0, qty) } : i
      )
      return { cart: next.filter((i) => i.qty > 0) }
    }),
  setBookingField: (k, v) =>
    set((s) => ({ booking: { ...s.booking, [k]: v } })),
  resetBooking: () =>
    set({
      booking: {
        date: '',
        time: '',
        guests: 1,
        eventId: null,
        preOrder: [],
        name: '',
        phone: '',
      },
    }),
}))
