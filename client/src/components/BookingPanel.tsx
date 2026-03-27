import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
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

  // Group seats by section for display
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
    <div className="sticky top-8 rounded-2xl border border-white/10 bg-[#12121a] p-5">
      <h3 className="mb-4 text-lg font-bold">Your Booking</h3>

      {selectedSeats.length === 0 ? (
        <p className="py-8 text-center text-sm text-white/40">
          Click on the seat map to select seats
        </p>
      ) : (
        <>
          {/* Selected seats grouped by section */}
          <div className="space-y-3 mb-4">
            {Object.entries(seatsBySection).map(([sectionId, group]) => (
              <div key={sectionId}>
                <div className="flex items-center gap-2 mb-1.5">
                  <div
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: group.color }}
                  />
                  <span className="text-xs font-medium text-white/60">{group.label}</span>
                </div>
                <div className="space-y-1">
                  {group.seats.map((seat) => (
                    <div
                      key={seat.id}
                      className="flex items-center justify-between rounded-lg bg-[#1a1a2e] px-3 py-2"
                    >
                      <span className="text-sm">{seat.id}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-white/50">
                          ৳{seat.pricePerSeat.toLocaleString()}
                        </span>
                        <button
                          onClick={() => deselectSeat(seat.id)}
                          className="rounded p-0.5 text-white/30 transition hover:text-red-400"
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

          <div className="mb-4 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-violet-400">৳{totalPrice.toLocaleString()}</span>
            </div>
          </div>

          {/* Guest Info */}
          <div className="space-y-3 mb-4">
            <input
              type="text"
              placeholder="Your Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-violet-500"
            />
            <input
              type="email"
              placeholder="Your Email *"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-violet-500"
            />
            <input
              type="tel"
              placeholder="Phone (optional)"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-3 py-2 text-sm text-white placeholder-white/30 outline-none focus:border-violet-500"
            />
          </div>

          {error && (
            <div className="mb-3 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
              {error}
            </div>
          )}

          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3 font-semibold text-white shadow-lg transition hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50"
          >
            {submitting ? 'Booking...' : 'Confirm Booking'}
          </button>
        </>
      )}
    </div>
  )
}
