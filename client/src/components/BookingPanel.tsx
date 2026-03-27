import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, ShoppingBag, User, Mail, Phone, Sparkles } from 'lucide-react'
import { useBookingStore, useTotalPrice } from '../store/bookingStore'
import { createBooking, type ApiSectionWithSeats } from '../services/api'

interface BookingPanelProps {
  eventId: string
  sections: ApiSectionWithSeats[]
}

export default function BookingPanel({ eventId, sections }: BookingPanelProps) {
  const { selectedSeats, deselectSeat } = useBookingStore()
  const totalPrice = useTotalPrice()
  const navigate = useNavigate()

  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleConfirm = async () => {
    if (selectedSeats.length === 0) return
    if (!customerName.trim() || !customerEmail.trim()) {
      setError('Please enter your name and email')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const booking = await createBooking({
        eventId,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        seats: selectedSeats.map((s) => ({
          sectionId: s.sectionId,
          rowId: s.rowId,
          seatNumber: s.number,
        })),
      })
      navigate(`/confirm/${booking._id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed')
    } finally {
      setSubmitting(false)
    }
  }

  // Group seats by section
  const seatsBySection = selectedSeats.reduce(
    (acc, seat) => {
      if (!acc[seat.sectionId]) {
        const sectionInfo = sections.find((s) => s.sectionId === seat.sectionId)
        acc[seat.sectionId] = {
          label: sectionInfo?.label ?? seat.sectionId,
          color: sectionInfo?.color ?? '#888',
          seats: [],
        }
      }
      acc[seat.sectionId].seats.push(seat)
      return acc
    },
    {} as Record<string, { label: string; color: string; seats: typeof selectedSeats }>,
  )

  return (
    <div className="sticky top-20 rounded-2xl surface-elevated overflow-hidden">
      {/* Header */}
      <div className="border-b border-white/[0.06] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15">
            <ShoppingBag className="h-4 w-4 text-violet-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold">Your Booking</h3>
            <p className="text-xs text-white/30">
              {selectedSeats.length === 0
                ? 'No seats selected'
                : `${selectedSeats.length} seat${selectedSeats.length !== 1 ? 's' : ''} selected`}
            </p>
          </div>
        </div>
      </div>

      <div className="p-5">
        {selectedSeats.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04]">
              <span className="text-2xl">🎯</span>
            </div>
            <div>
              <p className="text-sm font-medium text-white/50">Pick your seats</p>
              <p className="mt-0.5 text-xs text-white/25">Click seats on the map to begin</p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Selected Seats */}
            <div className="space-y-3">
              {Object.entries(seatsBySection).map(([sectionId, group]) => (
                <div key={sectionId}>
                  <div className="mb-1.5 flex items-center gap-2">
                    <div
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: group.color }}
                    />
                    <span className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                      {group.label}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {group.seats.map((seat) => (
                      <div
                        key={seat.id}
                        className="group flex items-center justify-between rounded-xl bg-white/[0.03] px-3 py-2.5 transition hover:bg-white/[0.06]"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold" style={{ backgroundColor: `${group.color}20`, color: group.color }}>
                            {seat.number}
                          </span>
                          <span className="text-sm font-medium text-white/70">{seat.id}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white/40">
                            ৳{seat.pricePerSeat.toLocaleString()}
                          </span>
                          <button
                            onClick={() => deselectSeat(seat.id)}
                            className="rounded-lg p-1 text-white/20 transition hover:bg-rose-500/10 hover:text-rose-400"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Divider + Total */}
            <div className="rounded-xl bg-gradient-to-r from-violet-500/10 via-fuchsia-500/10 to-rose-500/10 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/50">Total Amount</span>
                <span className="text-xl font-extrabold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                  ৳{totalPrice.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Guest Info */}
            <div className="space-y-3">
              <p className="text-xs font-semibold text-white/40 uppercase tracking-wider">Your Details</p>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="input-field input-with-icon"
                />
              </div>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  type="email"
                  placeholder="Email Address"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="input-field input-with-icon"
                />
              </div>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  type="tel"
                  placeholder="Phone (optional)"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="input-field input-with-icon"
                />
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                {error}
              </div>
            )}

            {/* Confirm Button */}
            <button
              onClick={handleConfirm}
              disabled={submitting}
              className="btn-primary flex w-full items-center justify-center gap-2 py-3.5 text-sm"
            >
              {submitting ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Booking...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Confirm Booking
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
