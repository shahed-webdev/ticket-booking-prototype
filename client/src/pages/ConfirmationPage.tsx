import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchBooking, type ApiBooking, type ApiEvent } from '../services/api'
import { useBookingStore } from '../store/bookingStore'
import { CheckCircle, Calendar, MapPin, ArrowLeft } from 'lucide-react'

export default function ConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const [booking, setBooking] = useState<ApiBooking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { clearSelection } = useBookingStore()

  useEffect(() => {
    clearSelection()
    if (!bookingId) return

    fetchBooking(bookingId)
      .then(setBooking)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [bookingId, clearSelection])

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-red-400">{error || 'Booking not found'}</p>
        <Link to="/" className="mt-4 inline-block text-violet-400 hover:underline">
          Back to Events
        </Link>
      </div>
    )
  }

  const event = booking.eventId as ApiEvent

  return (
    <section className="mx-auto max-w-2xl px-4 py-16">
      <div className="rounded-2xl border border-white/10 bg-[#12121a] p-8 text-center">
        {/* Success Icon */}
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
          <CheckCircle className="h-8 w-8 text-emerald-400" />
        </div>

        <h1 className="mb-2 text-2xl font-bold">Booking Confirmed!</h1>
        <p className="mb-8 text-white/50">Your tickets have been reserved successfully</p>

        {/* Booking Details */}
        <div className="space-y-4 text-left">
          {/* Booking reference */}
          <div className="rounded-xl bg-[#1a1a2e] p-4">
            <p className="text-xs text-white/40 mb-1">Booking Reference</p>
            <p className="font-mono text-sm text-violet-400">{booking._id}</p>
          </div>

          {/* Event info */}
          {typeof event === 'object' && (
            <div className="rounded-xl bg-[#1a1a2e] p-4">
              <h3 className="font-semibold mb-2">{event.name}</h3>
              <div className="space-y-1 text-sm text-white/50">
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" /> {event.venue}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5" /> {event.date}
                </div>
              </div>
            </div>
          )}

          {/* Customer */}
          <div className="rounded-xl bg-[#1a1a2e] p-4">
            <p className="text-xs text-white/40 mb-1">Customer</p>
            <p className="text-sm">{booking.customerName}</p>
            <p className="text-sm text-white/50">{booking.customerEmail}</p>
          </div>

          {/* Seats */}
          <div className="rounded-xl bg-[#1a1a2e] p-4">
            <p className="text-xs text-white/40 mb-2">Seats ({booking.seats.length})</p>
            <div className="flex flex-wrap gap-2">
              {booking.seats.map((seat, i) => (
                <span
                  key={i}
                  className="rounded-lg border border-white/10 bg-[#12121a] px-3 py-1 text-sm"
                >
                  {seat.sectionId}-{seat.rowId}-{seat.seatNumber}
                </span>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="rounded-xl bg-gradient-to-r from-violet-600/20 to-indigo-600/20 p-4">
            <div className="flex items-center justify-between">
              <span className="text-white/60">Total Amount</span>
              <span className="text-xl font-bold text-violet-400">
                ৳{booking.totalAmount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-lg border border-white/10 px-5 py-2.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Browse More Events
        </Link>
      </div>
    </section>
  )
}
