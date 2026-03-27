import { create } from 'zustand'

const MAX_SEATS = 8

export interface SelectedSeat {
  id: string
  number: number
  sectionId: string
  rowId: string
  pricePerSeat: number
}

interface BookingState {
  selectedSeats: SelectedSeat[]
  currentEventId: string | null
  selectSeat: (seat: SelectedSeat) => void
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
  return selectedSeats.reduce((sum, seat) => sum + seat.pricePerSeat, 0)
}
