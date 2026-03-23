export type SeatStatus = 'available' | 'booked' | 'selected'

export interface Seat {
  id: string
  number: number
  status: SeatStatus
}

export interface Row {
  id: string
  seats: Seat[]
}

export interface Section {
  id: string
  label: string
  color: string
  pricePerSeat: number
  rows: Row[]
}

export interface VenueLayout {
  sections: Section[]
}

export interface Event {
  id: string
  name: string
  venue: string
  date: string
  time: string
  imageUrl: string
  description: string
}
