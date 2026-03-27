import { Router, type Request, type Response } from 'express'
import { Booking } from '../models/Booking.js'
import { Event } from '../models/Event.js'
import { getSeatAvailability } from '../services/seatService.js'

const router = Router()

/** POST /api/bookings — Create a new booking */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { eventId, customerName, customerEmail, customerPhone, seats } = req.body

    // Validate required fields
    if (!eventId || !customerName || !customerEmail || !seats || seats.length === 0) {
      res.status(400).json({ error: 'Missing required fields: eventId, customerName, customerEmail, seats' })
      return
    }

    // Verify event exists and is published
    const event = await Event.findById(eventId)
    if (!event || event.status !== 'published') {
      res.status(404).json({ error: 'Event not found or not available' })
      return
    }

    // Check seat availability — make sure none of the requested seats are already booked
    const availability = await getSeatAvailability(eventId)
    const bookedSeats: string[] = []

    for (const requestedSeat of seats) {
      const section = availability.find((s) => s.sectionId === requestedSeat.sectionId)
      if (!section) {
        res.status(400).json({ error: `Invalid section: ${requestedSeat.sectionId}` })
        return
      }

      const row = section.rows.find((r) => r.rowId === requestedSeat.rowId)
      if (!row) {
        res.status(400).json({ error: `Invalid row: ${requestedSeat.rowId}` })
        return
      }

      const seat = row.seats.find((s) => s.number === requestedSeat.seatNumber)
      if (!seat) {
        res.status(400).json({ error: `Invalid seat number: ${requestedSeat.seatNumber}` })
        return
      }

      if (seat.status === 'booked') {
        bookedSeats.push(seat.id)
      }
    }

    if (bookedSeats.length > 0) {
      res.status(409).json({
        error: 'Some seats are already booked',
        bookedSeats,
      })
      return
    }

    // Calculate total from the venue layout pricing
    let totalAmount = 0
    for (const requestedSeat of seats) {
      const section = event.venueLayout.sections.find((s) => s.sectionId === requestedSeat.sectionId)
      if (section) {
        totalAmount += section.pricePerSeat
      }
    }

    // Create the booking
    const booking = await Booking.create({
      eventId,
      customerName,
      customerEmail,
      customerPhone: customerPhone || '',
      seats,
      totalAmount,
      status: 'confirmed',
    })

    res.status(201).json(booking)
  } catch (error) {
    console.error('Booking error:', error)
    res.status(500).json({ error: 'Failed to create booking' })
  }
})

/** GET /api/bookings/:id — Get booking confirmation */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('eventId')
    if (!booking) {
      res.status(404).json({ error: 'Booking not found' })
      return
    }
    res.json(booking)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking' })
  }
})

export default router
