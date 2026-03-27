import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, MapPin, Clock, ArrowRight, Sparkles, Search, Ticket } from 'lucide-react'
import { fetchEvents, type ApiEvent } from '../services/api'

export default function EventListPage() {
  const [events, setEvents] = useState<ApiEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchEvents()
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const filteredEvents = events.filter(
    (e) =>
      e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.venue.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 animate-ping rounded-full bg-violet-500/20" />
            <div className="relative h-12 w-12 animate-spin rounded-full border-2 border-violet-500/30 border-t-violet-500" />
          </div>
          <p className="text-sm text-white/30 animate-pulse">Loading events...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10">
            <span className="text-2xl">⚠️</span>
          </div>
          <p className="mb-2 text-lg font-semibold text-white">Something went wrong</p>
          <p className="mb-6 text-sm text-white/40">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen">
      {/* Background gradient mesh */}
      <div className="gradient-mesh pointer-events-none fixed inset-0" />

      {/* ═══ Hero Section ═══ */}
      <section className="relative overflow-hidden px-5 pt-8 pb-6 sm:px-8 sm:pt-12 sm:pb-10">
        <div className="mx-auto max-w-6xl">

          {/* Floating badge */}
          <div className="mb-4 inline-flex animate-fade-in-up items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3.5 py-1 text-xs font-semibold text-violet-300">
            <Sparkles className="h-3 w-3" />
            Live Events Near You
          </div>

          <h1
            className="animate-fade-in-up text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl"
            style={{ animationDelay: '0.05s', opacity: 0 }}
          >
            Discover & Book{' '}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-rose-400 bg-clip-text text-transparent">
              Amazing Events
            </span>
          </h1>

          <p
            className="mt-2 max-w-md animate-fade-in-up text-sm leading-relaxed text-white/40 sm:text-base"
            style={{ animationDelay: '0.15s', opacity: 0 }}
          >
            Pick the perfect seat with our interactive venue maps.
          </p>
        </div>
      </section>

      {/* ═══ Events Grid ═══ */}
      <section className="relative px-5 pb-24 sm:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Section header + Search */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-bold text-white/90">
                {searchQuery ? 'Search Results' : 'Upcoming Events'}
              </h2>
              <p className="mt-0.5 text-sm text-white/30">
                {filteredEvents.length} event{filteredEvents.length !== 1 ? 's' : ''} available
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="input-field input-with-icon text-sm"
              />
            </div>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/[0.02] py-24">
              <span className="mb-3 text-5xl">🎫</span>
              <p className="text-base font-medium text-white/40">
                {searchQuery ? 'No events match your search' : 'No events available right now'}
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="mt-4 text-sm text-violet-400 transition hover:text-violet-300"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="stagger-children grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event) => (
                <Link
                  key={event._id}
                  to={`/event/${event._id}`}
                  className="group surface-card overflow-hidden"
                >
                  {/* Image */}
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      src={event.imageUrl || 'https://picsum.photos/seed/event/800/500'}
                      alt={event.name}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
                    />
                    {/* Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0d0d16] via-[#0d0d16]/30 to-transparent" />

                    {/* Floating ticket badge */}
                    <div className="absolute top-3 right-3 flex items-center gap-1 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-semibold text-white/80 backdrop-blur-md">
                      <Ticket className="h-3 w-3 text-violet-400" />
                      Available
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 pt-4">
                    <h3 className="mb-4 text-[17px] font-bold leading-snug text-white transition-colors group-hover:text-violet-300">
                      {event.name}
                    </h3>

                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3 text-sm text-white/40">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10">
                          <MapPin className="h-4 w-4 text-violet-400" />
                        </div>
                        <span>{event.venue}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-white/40">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/10">
                          <Calendar className="h-4 w-4 text-fuchsia-400" />
                        </div>
                        <span>{event.date}</span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-white/40">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10">
                          <Clock className="h-4 w-4 text-rose-400" />
                        </div>
                        <span>{event.time}</span>
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
                      <span className="text-sm font-semibold text-violet-400 transition-colors group-hover:text-violet-300">
                        View Seats
                      </span>
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-500/10 transition-all group-hover:bg-violet-500/20">
                        <ArrowRight className="h-4 w-4 text-violet-400 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
