export type SeatStatus = 'available' | 'booked' | 'selected'

export interface Seat {
  id: string
  number: number
  sectionId: string
  rowId: string
  status: SeatStatus
}

export interface Row {
  rowId: string
  seats: Seat[]
}

export interface Section {
  sectionId: string
  label: string
  color: string
  pricePerSeat: number
  rows: Row[]
}

export interface VenueLayout {
  sections: Section[]
}

export interface Event {
  _id: string
  name: string
  venue: string
  date: string
  time: string
  imageUrl: string
  description: string
  status: string
  venueLayout?: VenueLayout
}
