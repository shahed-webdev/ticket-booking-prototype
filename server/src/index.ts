import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { connectDB } from './config/db.js'
import eventsRouter from './routes/events.js'
import bookingsRouter from './routes/bookings.js'
import authRouter from './routes/auth.js'
import adminRouter from './routes/admin.js'

dotenv.config()

const PORT = process.env.PORT || 5000

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/events', eventsRouter)
app.use('/api/bookings', bookingsRouter)
app.use('/api/auth', authRouter)
app.use('/api/admin', adminRouter)

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// Start server
async function start() {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
  })
}

start()
