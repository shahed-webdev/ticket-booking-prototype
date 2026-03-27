import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { Admin } from '../models/Admin.js'
import { Event } from '../models/Event.js'

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ticket-booking'

async function seed() {
  await mongoose.connect(MONGODB_URI)
  console.log('✅ Connected to MongoDB')

  // ─── Seed Admin ───
  const existingAdmin = await Admin.findOne({ email: 'admin@tickets.com' })
  if (!existingAdmin) {
    const hash = await bcrypt.hash('admin123', 10)
    await Admin.create({
      name: 'Admin User',
      email: 'admin@tickets.com',
      passwordHash: hash,
    })
    console.log('👤 Created admin: admin@tickets.com / admin123')
  } else {
    console.log('👤 Admin already exists, skipping')
  }

  // ─── Seed Events ───
  const existingEvents = await Event.countDocuments()
  if (existingEvents === 0) {
    await Event.insertMany([
      {
        name: 'Arctic Monkeys Live',
        venue: 'National Stadium, Dhaka',
        date: 'April 12, 2025',
        time: '8:00 PM',
        description:
          'Experience the electrifying energy of Arctic Monkeys live at the National Stadium. One night only — an unforgettable evening of indie rock anthems under the Dhaka sky.',
        imageUrl: 'https://picsum.photos/seed/arctic-monkeys/800/400',
        status: 'published',
        venueLayout: {
          sections: [
            {
              sectionId: 'VIP',
              label: 'VIP Front',
              color: '#FFD700',
              pricePerSeat: 8000,
              rows: [
                { rowId: 'VIP1', seatCount: 8 },
                { rowId: 'VIP2', seatCount: 8 },
              ],
            },
            {
              sectionId: 'A',
              label: 'Section A',
              color: '#e63946',
              pricePerSeat: 3500,
              rows: [
                { rowId: 'A1', seatCount: 12 },
                { rowId: 'A2', seatCount: 12 },
                { rowId: 'A3', seatCount: 12 },
                { rowId: 'A4', seatCount: 12 },
              ],
            },
            {
              sectionId: 'B',
              label: 'Section B',
              color: '#4361ee',
              pricePerSeat: 2000,
              rows: [
                { rowId: 'B1', seatCount: 14 },
                { rowId: 'B2', seatCount: 14 },
                { rowId: 'B3', seatCount: 14 },
                { rowId: 'B4', seatCount: 14 },
              ],
            },
          ],
        },
      },
      {
        name: 'Dua Lipa — Radical Optimism Tour',
        venue: 'Bangabandhu International Conference Center',
        date: 'May 20, 2025',
        time: '7:30 PM',
        description:
          'Pop sensation Dua Lipa brings her Radical Optimism World Tour to Dhaka. Get ready for a night of chart-topping hits, stunning visuals, and non-stop dancing.',
        imageUrl: 'https://picsum.photos/seed/dua-lipa/800/400',
        status: 'published',
        venueLayout: {
          sections: [
            {
              sectionId: 'PLATINUM',
              label: 'Platinum',
              color: '#c0c0c0',
              pricePerSeat: 10000,
              rows: [
                { rowId: 'P1', seatCount: 10 },
                { rowId: 'P2', seatCount: 10 },
              ],
            },
            {
              sectionId: 'GOLD',
              label: 'Gold',
              color: '#FFD700',
              pricePerSeat: 6000,
              rows: [
                { rowId: 'G1', seatCount: 14 },
                { rowId: 'G2', seatCount: 14 },
                { rowId: 'G3', seatCount: 14 },
              ],
            },
            {
              sectionId: 'GENERAL',
              label: 'General',
              color: '#4cc9f0',
              pricePerSeat: 2500,
              rows: [
                { rowId: 'GN1', seatCount: 16 },
                { rowId: 'GN2', seatCount: 16 },
                { rowId: 'GN3', seatCount: 16 },
                { rowId: 'GN4', seatCount: 16 },
              ],
            },
          ],
        },
      },
      {
        name: 'Classical Night — Raga Resonance',
        venue: 'Shilpakala Academy Auditorium',
        date: 'June 5, 2025',
        time: '6:00 PM',
        description:
          'An intimate evening of Indian classical music featuring renowned sitar and tabla maestros. Immerse yourself in the timeless beauty of ragas in a world-class acoustic setting.',
        imageUrl: 'https://picsum.photos/seed/classical-raga/800/400',
        status: 'published',
        venueLayout: {
          sections: [
            {
              sectionId: 'FRONT',
              label: 'Front Row',
              color: '#e63946',
              pricePerSeat: 5000,
              rows: [
                { rowId: 'F1', seatCount: 10 },
                { rowId: 'F2', seatCount: 10 },
              ],
            },
            {
              sectionId: 'MIDDLE',
              label: 'Middle',
              color: '#f4a261',
              pricePerSeat: 3000,
              rows: [
                { rowId: 'M1', seatCount: 12 },
                { rowId: 'M2', seatCount: 12 },
                { rowId: 'M3', seatCount: 12 },
              ],
            },
            {
              sectionId: 'BACK',
              label: 'Back',
              color: '#2a9d8f',
              pricePerSeat: 1500,
              rows: [
                { rowId: 'BK1', seatCount: 14 },
                { rowId: 'BK2', seatCount: 14 },
                { rowId: 'BK3', seatCount: 14 },
              ],
            },
          ],
        },
      },
    ])
    console.log('🎫 Seeded 3 sample events')
  } else {
    console.log(`🎫 ${existingEvents} events already exist, skipping`)
  }

  await mongoose.disconnect()
  console.log('✅ Seed complete. Disconnected.')
}

seed().catch((err) => {
  console.error('Seed error:', err)
  process.exit(1)
})
