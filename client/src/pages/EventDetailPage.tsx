import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchEventById, fetchSeatAvailability, type ApiEvent, type ApiSectionWithSeats } from '../services/api'
import SeatMap from '../components/SeatMap'
import BookingPanel from '../components/BookingPanel'
import { useBookingStore } from '../store/bookingStore'
import { Calendar, MapPin, Clock, ArrowLeft, Users } from 'lucide-react'

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [event, setEvent] = useState<ApiEvent | null>(null)
  const [sections, setSections] = useState<ApiSectionWithSeats[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { setEvent: setStoreEvent, clearSelection } = useBookingStore()

  useEffect(() => {
    if (!id) return
    clearSelection()
    setStoreEvent(id)

    Promise.all([fetchEventById(id), fetchSeatAvailability(id)])
      .then(([eventData, seatData]) => {
        setEvent(eventData)
        setSections(seatData)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [id, setStoreEvent, clearSelection])

  const totalSeats = sections.reduce(
    (sum, s) => sum + s.rows.reduce((rs, r) => rs + r.seats.length, 0),
    0,
  )
  const availableSeats = sections.reduce(
    (sum, s) =>
      sum + s.rows.reduce((rs, r) => rs + r.seats.filter((seat) => seat.status === 'available').length, 0),
    0,
  )

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 animate-ping rounded-full bg-violet-500/20" />
            <div className="relative h-12 w-12 animate-spin rounded-full border-2 border-violet-500/30 border-t-violet-500" />
          </div>
          <p className="text-sm text-white/30 animate-pulse">Loading event...</p>
        </div>
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10">
            <span className="text-2xl">⚠️</span>
          </div>
          <p className="mb-2 font-semibold">{error || 'Event not found'}</p>
          <Link to="/" className="mt-4 inline-block text-sm text-violet-400 hover:underline">
            ← Back to Events
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen">
      <div className="gradient-mesh pointer-events-none fixed inset-0" />

      <section className="relative px-5 py-6 sm:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Back Button */}
          <Link
            to="/"
            className="mb-6 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-white/40 transition hover:bg-white/[0.05] hover:text-white/70"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>

          {/* Event Hero */}
          <div className="mb-8 animate-fade-in-up rounded-2xl surface-elevated overflow-hidden">
            {/* Banner Image */}
            <div className="relative h-40 sm:h-56 overflow-hidden">
              <img
                src={event.imageUrl || 'https://picsum.photos/seed/event/800/400'}
                alt={event.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141420] via-[#141420]/60 to-transparent" />
            </div>

            {/* Info bar */}
            <div className="px-5 pb-5 pt-4 sm:px-7">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{event.name}</h1>

              <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-white/40">
                <span className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-violet-400/60" />
                  {event.venue}
                </span>
                <span className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-fuchsia-400/60" />
                  {event.date}
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-rose-400/60" />
                  {event.time}
                </span>
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-emerald-400/60" />
                  {availableSeats}/{totalSeats} seats available
                </span>
              </div>

              {event.description && (
                <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/30">
                  {event.description}
                </p>
              )}
            </div>
          </div>

          {/* Seat Map + Booking Panel */}
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="animate-fade-in-up rounded-2xl surface-elevated p-4 sm:p-5" style={{ animationDelay: '0.1s' }}>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-white/80">Select Your Seats</h2>
                <span className="text-xs text-white/25">Click to select · Max 8 seats</span>
              </div>
              <SeatMap sections={sections} />
            </div>

            <div className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <BookingPanel eventId={event._id} sections={sections} />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
