import { useParams, Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { events } from '../data/events'
import { useBookingStore } from '../store/bookingStore'
import { useEffect } from 'react'
import SeatMap from '../components/SeatMap'
import BookingPanel from '../components/BookingPanel'

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const setEvent = useBookingStore((s) => s.setEvent)

  const event = events.find((e) => e.id === id)

  useEffect(() => {
    if (id) setEvent(id)
  }, [id, setEvent])

  if (!event) {
    return (
      <section className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in-up">
        <h2 className="font-heading text-2xl font-bold mb-2">Event not found</h2>
        <p className="text-[#8a8a9a] mb-6">
          The event you're looking for doesn't exist or has been removed.
        </p>
        <Link
          to="/"
          className="rounded-xl bg-[#e63946] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#ff4d5a] transition-colors"
        >
          ← Back to Events
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-6 py-10 animate-fade-in-up">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-[#8a8a9a] mb-6">
        <Link to="/" className="hover:text-white transition-colors">
          Events
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-white">{event.name}</span>
      </nav>

      {/* Event Header */}
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold md:text-4xl">{event.name}</h1>
        <p className="mt-2 text-[#8a8a9a]">
          {event.venue} · {event.date} · {event.time}
        </p>
      </div>

      {/* Two-column layout */}
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left — Seat Map */}
        <div className="lg:w-[60%]">
          <SeatMap />
        </div>

        {/* Right — Booking Panel */}
        <div className="lg:w-[40%]">
          <BookingPanel />
        </div>
      </div>

      {/* Footer note */}
      <p className="mt-10 text-center text-xs text-[#8a8a9a]/60">
        Seats are held for your session only. No payment required for this preview.
      </p>
    </section>
  )
}
