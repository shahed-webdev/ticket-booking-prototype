import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchEventById, fetchSeatAvailability, type ApiEvent, type ApiSectionWithSeats } from '../services/api'
import SeatMap from '../components/SeatMap'
import BookingPanel from '../components/BookingPanel'
import { useBookingStore } from '../store/bookingStore'
import { Calendar, MapPin, Clock } from 'lucide-react'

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

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    )
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-red-400">{error || 'Event not found'}</p>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      {/* Event Info */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{event.name}</h1>
        <div className="mt-2 flex flex-wrap gap-4 text-sm text-white/50">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> {event.venue}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> {event.date}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {event.time}
          </span>
        </div>
        {event.description && (
          <p className="mt-3 max-w-3xl text-sm text-white/40">{event.description}</p>
        )}
      </div>

      {/* Seat Map + Booking Panel */}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-white/10 bg-[#12121a] p-4">
          <SeatMap sections={sections} />
        </div>
        <BookingPanel eventId={event._id} sections={sections} />
      </div>
    </section>
  )
}
