import { useNavigate } from 'react-router-dom'
import { ArrowRight, MapPin, Calendar, Clock } from 'lucide-react'
import { events } from '../data/events'

export default function EventListPage() {
  const navigate = useNavigate()

  return (
    <section className="mx-auto max-w-7xl px-6 py-16 animate-fade-in-up">
      {/* Heading */}
      <div className="mb-12 text-center">
        <h1 className="font-heading text-4xl font-bold tracking-tight md:text-5xl">
          Upcoming <span className="text-[#e63946]">Events</span>
        </h1>
        <p className="mt-3 text-[#8a8a9a]">
          Select an event to browse seats and book your tickets
        </p>
      </div>

      {/* Event Grid */}
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <article
            key={event.id}
            className="group glass-card overflow-hidden rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:border-[#e63946]/50 hover:glow-red cursor-pointer"
            onClick={() => navigate(`/event/${event.id}`)}
          >
            {/* Image */}
            <div className="relative overflow-hidden">
              <img
                src={event.imageUrl}
                alt={event.name}
                className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0f] to-transparent" />
            </div>

            {/* Content */}
            <div className="p-5">
              <h2 className="font-heading text-xl font-bold text-white group-hover:text-[#e63946] transition-colors">
                {event.name}
              </h2>

              <div className="mt-3 space-y-1.5 text-sm text-[#8a8a9a]">
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-[#e63946]" />
                  {event.venue}
                </p>
                <p className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-[#e63946]" />
                  {event.date}
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 text-[#e63946]" />
                  {event.time}
                </p>
              </div>

              <button
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#e63946] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[#ff4d5a] hover:gap-3"
                onClick={(e) => {
                  e.stopPropagation()
                  navigate(`/event/${event.id}`)
                }}
              >
                Book Tickets
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
