import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { useBookingStore } from '../store/bookingStore'
import { events } from '../data/events'
import { seatMap } from '../data/seatMap'

function generateRef(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = 'TKT-'
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

function getSectionInfo(seatId: string) {
  const secId = seatId.split('-').slice(0, -2).join('-')
  const section = seatMap.sections.find((s) => s.id === secId)
  return { label: section?.label ?? secId, price: section?.pricePerSeat ?? 0 }
}

export default function ConfirmationPage() {
  const navigate = useNavigate()
  const { selectedSeats, currentEventId, clearSelection } = useBookingStore()
  const clearedRef = useRef(false)

  // Capture data before clearing
  const bookingData = useMemo(
    () => ({
      seats: [...selectedSeats],
      eventId: currentEventId,
      ref: generateRef(),
      total: selectedSeats.reduce((sum, s) => sum + getSectionInfo(s.id).price, 0),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const event = events.find((e) => e.id === bookingData.eventId)

  useEffect(() => {
    if (bookingData.seats.length === 0) {
      navigate('/', { replace: true })
      return
    }
    if (!clearedRef.current) {
      clearedRef.current = true
      clearSelection()
    }
  }, [bookingData.seats.length, clearSelection, navigate])

  if (bookingData.seats.length === 0) return null

  return (
    <section className="mx-auto max-w-xl px-6 py-16 animate-fade-in-up">
      {/* Checkmark */}
      <div className="flex justify-center mb-6">
        <CheckCircle2 className="h-20 w-20 text-[#22c55e] animate-checkmark" />
      </div>

      <h1 className="font-heading text-3xl font-bold text-center">Booking Confirmed!</h1>
      <p className="text-center text-[#8a8a9a] mt-2 mb-8">
        Your seats have been reserved successfully.
      </p>

      {/* Summary card */}
      <div className="glass-card rounded-2xl p-6">
        {event && (
          <div className="mb-5">
            <h2 className="font-heading text-lg font-bold">{event.name}</h2>
            <p className="text-sm text-[#8a8a9a] mt-1">
              {event.venue} · {event.date} · {event.time}
            </p>
          </div>
        )}

        <div className="border-t border-[#2a2a3a] pt-4">
          {/* Seat table */}
          <div className="grid grid-cols-3 text-xs font-semibold text-[#8a8a9a] uppercase tracking-wider mb-2 px-1">
            <span>Seat</span>
            <span>Section</span>
            <span className="text-right">Price</span>
          </div>
          <div className="space-y-1.5">
            {bookingData.seats.map((seat) => {
              const info = getSectionInfo(seat.id)
              return (
                <div
                  key={seat.id}
                  className="grid grid-cols-3 text-sm bg-[#1a1a2e] rounded-lg px-3 py-2"
                >
                  <span className="font-medium text-white">{seat.id}</span>
                  <span className="text-[#8a8a9a]">{info.label}</span>
                  <span className="text-right text-white/80 tabular-nums">
                    ৳{info.price.toLocaleString()}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Total */}
          <div className="flex justify-between items-baseline mt-4 pt-4 border-t border-[#2a2a3a]">
            <span className="font-semibold text-white">Total</span>
            <span className="font-heading text-2xl font-bold text-white tabular-nums">
              ৳{bookingData.total.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Booking ref */}
        <div className="mt-5 flex items-center justify-between rounded-xl bg-[#1a1a2e] px-4 py-3">
          <span className="text-xs text-[#8a8a9a]">Booking Reference</span>
          <span className="font-mono text-sm font-bold tracking-wider text-[#e63946]">
            {bookingData.ref}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 space-y-3">
        <button
          onClick={() => navigate('/')}
          className="w-full rounded-xl bg-[#e63946] py-3 text-sm font-semibold text-white hover:bg-[#ff4d5a] transition-colors"
        >
          Book More Tickets
        </button>
        <button
          disabled
          className="w-full rounded-xl border border-[#2a2a3a] py-2.5 text-sm text-[#8a8a9a] cursor-not-allowed opacity-40"
        >
          Download Ticket (coming soon)
        </button>
      </div>

      <p className="mt-8 text-center text-xs text-[#8a8a9a]/50">
        This is a prototype. No real tickets were issued.
      </p>
    </section>
  )
}
