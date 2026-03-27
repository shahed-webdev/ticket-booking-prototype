import { Router, type Response } from 'express'
import { Event } from '../models/Event.js'
import { Booking } from '../models/Booking.js'
import { authMiddleware, type AuthRequest } from '../middleware/auth.js'

const router = Router()

// All admin routes are protected
router.use(authMiddleware)

/** GET /api/admin/dashboard — Stats overview */
router.get('/dashboard', async (_req: AuthRequest, res: Response) => {
  try {
    const totalEvents = await Event.countDocuments()
    const publishedEvents = await Event.countDocuments({ status: 'published' })
    const totalBookings = await Booking.countDocuments({ status: 'confirmed' })

    const revenueResult = await Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ])
    const totalRevenue = revenueResult.length > 0 ? revenueResult[0].total : 0

    res.json({
      totalEvents,
      publishedEvents,
      totalBookings,
      totalRevenue,
    })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' })
  }
})

/** GET /api/admin/events — List all events (including drafts) */
router.get('/events', async (_req: AuthRequest, res: Response) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 })
    res.json(events)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' })
  }
})

/** POST /api/admin/events — Create a new event */
router.post('/events', async (req: AuthRequest, res: Response) => {
  try {
    const { name, venue, date, time, description, imageUrl, status, venueLayout } = req.body

    if (!name || !venue || !date || !time || !venueLayout) {
      res.status(400).json({ error: 'Missing required fields: name, venue, date, time, venueLayout' })
      return
    }

    const event = await Event.create({
      name,
      venue,
      date,
      time,
      description: description || '',
      imageUrl: imageUrl || '',
      status: status || 'draft',
      venueLayout,
    })

    res.status(201).json(event)
  } catch (error) {
    console.error('Create event error:', error)
    res.status(500).json({ error: 'Failed to create event' })
  }
})

/** PUT /api/admin/events/:id — Update an event */
router.put('/events/:id', async (req: AuthRequest, res: Response) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true },
    )

    if (!event) {
      res.status(404).json({ error: 'Event not found' })
      return
    }

    res.json(event)
  } catch (error) {
    res.status(500).json({ error: 'Failed to update event' })
  }
})

/** DELETE /api/admin/events/:id — Delete an event */
router.delete('/events/:id', async (req: AuthRequest, res: Response) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id)
    if (!event) {
      res.status(404).json({ error: 'Event not found' })
      return
    }
    res.json({ message: 'Event deleted' })
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event' })
  }
})

/** GET /api/admin/bookings — List all bookings */
router.get('/bookings', async (req: AuthRequest, res: Response) => {
  try {
    const { eventId } = req.query
    const filter: Record<string, unknown> = {}
    if (eventId) filter.eventId = eventId

    const bookings = await Booking.find(filter)
      .populate('eventId', 'name venue date')
      .sort({ bookedAt: -1 })

    res.json(bookings)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookings' })
  }
})

export default router
