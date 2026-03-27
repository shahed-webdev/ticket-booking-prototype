import { Event, type ISection } from '../models/Event.js'
import { Booking } from '../models/Booking.js'

export interface SeatInfo {
  id: string
  sectionId: string
  rowId: string
  number: number
  status: 'available' | 'booked'
}

export interface SectionWithSeats {
  sectionId: string
  label: string
  color: string
  pricePerSeat: number
  rows: {
    rowId: string
    seats: SeatInfo[]
  }[]
}

/**
 * Get all seats for an event with their availability status.
 * Cross-references the event's venue layout with confirmed bookings.
 */
export async function getSeatAvailability(eventId: string): Promise<SectionWithSeats[]> {
  const event = await Event.findById(eventId)
  if (!event) throw new Error('Event not found')

  // Get all confirmed bookings for this event
  const bookings = await Booking.find({ eventId, status: 'confirmed' })

  // Build a set of booked seat keys for fast lookup: "sectionId|rowId|seatNumber"
  const bookedSet = new Set<string>()
  for (const booking of bookings) {
    for (const seat of booking.seats) {
      bookedSet.add(`${seat.sectionId}|${seat.rowId}|${seat.seatNumber}`)
    }
  }

  // Build the full seat grid with availability
  return event.venueLayout.sections.map((section: ISection) => ({
    sectionId: section.sectionId,
    label: section.label,
    color: section.color,
    pricePerSeat: section.pricePerSeat,
    rows: section.rows.map((row) => ({
      rowId: row.rowId,
      seats: Array.from({ length: row.seatCount }, (_, i) => {
        const seatNumber = i + 1
        const seatKey = `${section.sectionId}|${row.rowId}|${seatNumber}`
        return {
          id: `${section.sectionId}-${row.rowId}-${seatNumber}`,
          sectionId: section.sectionId,
          rowId: row.rowId,
          number: seatNumber,
          status: bookedSet.has(seatKey) ? 'booked' as const : 'available' as const,
        }
      }),
    })),
  }))
}
