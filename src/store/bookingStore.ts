import { create } from 'zustand'
import type { Seat } from '../types'
import { seatMap } from '../data/seatMap'

const MAX_SEATS = 8

/** Build a lookup: sectionId → pricePerSeat */
const sectionPriceMap = new Map(
  seatMap.sections.map((s) => [s.id, s.pricePerSeat]),
)

/** Extract section id from seat id (e.g. "VIP-1-5" → "VIP", "A-2-3" → "A") */
function sectionIdFromSeat(seatId: string): string {
  const parts = seatId.split('-')
  // Handle multi-char section ids like "VIP"
  return parts.slice(0, -2).join('-')
}

interface BookingState {
  selectedSeats: Seat[]
  currentEventId: string | null
  selectSeat: (seat: Seat) => void
  deselectSeat: (seatId: string) => void
  clearSelection: () => void
  setEvent: (eventId: string) => void
}

export const useBookingStore = create<BookingState>((set, get) => ({
  selectedSeats: [],
  currentEventId: null,

  selectSeat: (seat) => {
    const { selectedSeats } = get()
    if (selectedSeats.length >= MAX_SEATS) return
    if (selectedSeats.some((s) => s.id === seat.id)) return
    set({ selectedSeats: [...selectedSeats, seat] })
  },

  deselectSeat: (seatId) => {
    set((state) => ({
      selectedSeats: state.selectedSeats.filter((s) => s.id !== seatId),
    }))
  },

  clearSelection: () => {
    set({ selectedSeats: [] })
  },

  setEvent: (eventId) => {
    set({ currentEventId: eventId })
  },
}))

/** Derived selector — total price of selected seats */
export function useTotalPrice(): number {
  const selectedSeats = useBookingStore((s) => s.selectedSeats)
  return selectedSeats.reduce((sum, seat) => {
    const secId = sectionIdFromSeat(seat.id)
    const price = sectionPriceMap.get(secId) ?? 0
    return sum + price
  }, 0)
}
