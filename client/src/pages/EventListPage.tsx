import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Clock } from 'lucide-react'
import { fetchEvents, type ApiEvent } from '../services/api'

export default function EventListPage() {
  const [events, setEvents] = useState<ApiEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchEvents()
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-red-400">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm text-white"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Upcoming Events</h1>
        <p className="mt-1 text-white/50">Find your next unforgettable experience</p>
      </div>

      {events.length === 0 ? (
        <p className="py-20 text-center text-white/40">No events available right now.</p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Link
              key={event._id}
              to={`/event/${event._id}`}
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#12121a] transition hover:border-violet-500/50 hover:shadow-lg hover:shadow-violet-500/10"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={event.imageUrl || 'https://picsum.photos/seed/event/800/400'}
                  alt={event.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12121a] to-transparent" />
              </div>
              <div className="p-5">
                <h2 className="mb-2 text-lg font-bold text-white group-hover:text-violet-300 transition">
                  {event.name}
                </h2>
                <div className="space-y-1.5 text-sm text-white/50">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    {event.venue}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5" />
                    {event.date}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5" />
                    {event.time}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
