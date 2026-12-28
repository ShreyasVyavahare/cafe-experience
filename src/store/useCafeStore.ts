import { create } from 'zustand'

export type Screen = 'entrance' | 'explore' | 'booking'
export type EventModeId = 'day' | 'candlelight' | 'birthday'

export interface Dish {
  id: string
  category: string
  name: string
  price: number
  photo: string | null
  glb?: string | null
}

export interface Table {
  id: string
  label: string
  capacity: number
  position: [number, number, number]
  rotationY?: number
}

export interface EventMode {
  id: EventModeId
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
  glb?: string | null
}

export interface BookingForm {
  date: string
  time: string
  guests: number
  eventId: EventModeId | null
  preOrder: string[]
  name: string
  phone: string
}

interface CafeState {
  content: CafeContent | null
  screen: Screen
  menuOpen: boolean
  selectedTableId: string | null
  tableViewActive: boolean
  eventMode: EventModeId
  walkthroughProgress: number
  activeDish3d: Dish | null
  cart: CartItem[]
  booking: BookingForm
  soundEnabled: boolean
  setContent: (c: CafeContent) => void
  setScreen: (s: Screen) => void
  openMenu: () => void
  closeMenu: () => void
  toggleMenu: () => void
  selectTable: (id: string | null) => void
  enterTableView: (id: string) => void
  exitTableView: () => void
  setEventMode: (mode: EventModeId) => void
  setWalkthroughProgress: (p: number) => void
  setActiveDish3d: (dish: Dish | null) => void
  addToCart: (dish: Dish) => void
  removeFromCart: (dishId: string) => void
  setQty: (dishId: string, qty: number) => void
  setBookingField: (k: keyof BookingForm, v: string | number | null | string[]) => void
  resetBooking: () => void
  toggleSound: () => void
}

export const useCafeStore = create<CafeState>((set) => ({
  content: null,
  screen: 'entrance',
  menuOpen: false,
  selectedTableId: null,
  tableViewActive: false,
  eventMode: 'day',
  walkthroughProgress: 0,
  activeDish3d: null,
  cart: [],
  booking: {
    date: '',
    time: '',
    guests: 1,
    eventId: 'day',
    preOrder: [],
    name: '',
    phone: '',
  },
  soundEnabled: false,
  setContent: (c) => set({ content: c }),
  setScreen: (s) => set({ screen: s }),
  openMenu: () => set({ menuOpen: true }),
  closeMenu: () => set({ menuOpen: false }),
  toggleMenu: () => set((s) => ({ menuOpen: !s.menuOpen })),
  selectTable: (id) => set({ selectedTableId: id }),
  enterTableView: (id) =>
    set({
      screen: 'explore',
      selectedTableId: id,
      tableViewActive: true,
    }),
  exitTableView: () => set({ tableViewActive: false }),
  setEventMode: (mode) =>
    set((s) => ({
      eventMode: mode,
      booking: { ...s.booking, eventId: mode },
    })),
  setWalkthroughProgress: (p) => set({ walkthroughProgress: p }),
  setActiveDish3d: (dish) => set({ activeDish3d: dish }),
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
          {
            dishId: dish.id,
            name: dish.name,
            price: dish.price,
            qty: 1,
            glb: dish.glb ?? null,
          },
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
    set((s) => ({
      booking: {
        date: '',
        time: '',
        guests: 1,
        eventId: s.eventMode,
        preOrder: [],
        name: '',
        phone: '',
      },
    })),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),
}))
