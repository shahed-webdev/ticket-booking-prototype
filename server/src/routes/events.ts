import { Router, type Request, type Response } from 'express'
import { Event } from '../models/Event.js'
import { getSeatAvailability } from '../services/seatService.js'

const router = Router()

/** GET /api/events — List all published events */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const events = await Event.find({ status: 'published' })
      .select('-venueLayout')
      .sort({ date: 1 })
    res.json(events)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' })
  }
})

/** GET /api/events/:id — Get event details with venue layout */
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const event = await Event.findById(req.params.id)
    if (!event) {
      res.status(404).json({ error: 'Event not found' })
      return
    }
    res.json(event)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch event' })
  }
})

/** GET /api/events/:id/seats — Get seat availability */
router.get('/:id/seats', async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string
    const sections = await getSeatAvailability(id)
    res.json(sections)
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to fetch seats'
    res.status(500).json({ error: message })
  }
})

export default router
