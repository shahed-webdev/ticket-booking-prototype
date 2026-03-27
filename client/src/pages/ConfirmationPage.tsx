import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { fetchBooking, type ApiBooking, type ApiEvent } from '../services/api'
import { useBookingStore } from '../store/bookingStore'
import { CheckCircle, Calendar, MapPin, ArrowLeft, Copy, Check, Ticket } from 'lucide-react'

export default function ConfirmationPage() {
  const { bookingId } = useParams<{ bookingId: string }>()
  const [booking, setBooking] = useState<ApiBooking | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const { clearSelection } = useBookingStore()

  useEffect(() => {
    clearSelection()
    if (!bookingId) return

    fetchBooking(bookingId)
      .then(setBooking)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [bookingId, clearSelection])

  const handleCopy = () => {
    if (booking?._id) {
      navigator.clipboard.writeText(booking._id)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative h-12 w-12">
            <div className="absolute inset-0 animate-ping rounded-full bg-emerald-500/20" />
            <div className="relative h-12 w-12 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-500" />
          </div>
          <p className="text-sm text-white/30 animate-pulse">Loading confirmation...</p>
        </div>
      </div>
    )
  }

  if (error || !booking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center px-4">
        <div className="max-w-sm text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10">
            <span className="text-2xl">⚠️</span>
          </div>
          <p className="mb-2 font-semibold">{error || 'Booking not found'}</p>
          <Link to="/" className="mt-4 inline-block text-sm text-violet-400 hover:underline">
            ← Back to Events
          </Link>
        </div>
      </div>
    )
  }

  const event = booking.eventId as ApiEvent

  return (
    <div className="relative min-h-screen">
      <div className="gradient-mesh pointer-events-none fixed inset-0" />

      <section className="relative mx-auto max-w-2xl px-5 py-12 sm:py-20">
        <div className="animate-fade-in-up rounded-3xl surface-elevated overflow-hidden">
          {/* Success Header */}
          <div className="relative overflow-hidden border-b border-white/[0.06] px-6 py-10 text-center sm:px-10">
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/8 to-transparent" />

            <div className="relative">
              <div className="mx-auto mb-4 flex h-20 w-20 animate-checkmark items-center justify-center rounded-full bg-emerald-500/15 ring-4 ring-emerald-500/10">
                <CheckCircle className="h-10 w-10 text-emerald-400" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                Booking Confirmed!
              </h1>
              <p className="mt-2 text-sm text-white/40">
                Your tickets have been reserved successfully
              </p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-4 p-6 sm:p-8">
            {/* Booking Reference */}
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <p className="mb-1 text-xs font-semibold text-white/30 uppercase tracking-wider">
                Booking Reference
              </p>
              <div className="flex items-center gap-3">
                <p className="font-mono text-sm text-violet-400 break-all">{booking._id}</p>
                <button
                  onClick={handleCopy}
                  className="flex-shrink-0 rounded-lg p-1.5 text-white/30 transition hover:bg-white/[0.06] hover:text-white/60"
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Event Info */}
            {typeof event === 'object' && (
              <div className="rounded-2xl bg-white/[0.03] p-4">
                <p className="mb-2 text-xs font-semibold text-white/30 uppercase tracking-wider">
                  Event
                </p>
                <h3 className="text-base font-bold">{event.name}</h3>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/40">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-violet-400/60" />
                    {event.venue}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-fuchsia-400/60" />
                    {event.date}
                  </span>
                </div>
              </div>
            )}

            {/* Customer */}
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <p className="mb-1 text-xs font-semibold text-white/30 uppercase tracking-wider">
                Customer
              </p>
              <p className="text-sm font-medium">{booking.customerName}</p>
              <p className="text-sm text-white/40">{booking.customerEmail}</p>
            </div>

            {/* Seats */}
            <div className="rounded-2xl bg-white/[0.03] p-4">
              <p className="mb-2 text-xs font-semibold text-white/30 uppercase tracking-wider">
                Seats ({booking.seats.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {booking.seats.map((seat, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white/70 ring-1 ring-white/[0.06]"
                  >
                    <Ticket className="h-3 w-3 text-violet-400/60" />
                    {seat.sectionId}-{seat.rowId}-{seat.seatNumber}
                  </span>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="rounded-2xl bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-rose-500/10 p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/50">Total Paid</span>
                <span className="text-2xl font-extrabold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  ৳{booking.totalAmount.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-white/[0.06] px-6 py-5 text-center sm:px-8">
            <Link
              to="/"
              className="btn-ghost inline-flex items-center gap-2 text-sm"
            >
              <ArrowLeft className="h-4 w-4" />
              Browse More Events
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
