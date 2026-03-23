import { Trash2 } from 'lucide-react'
import { useBookingStore, useTotalPrice } from '../store/bookingStore'
import { seatMap } from '../data/seatMap'
import { useNavigate } from 'react-router-dom'

/** Lookup section label + price by seat id */
function getSectionInfo(seatId: string) {
  const secId = seatId.split('-').slice(0, -2).join('-')
  const section = seatMap.sections.find((s) => s.id === secId)
  return {
    label: section?.label ?? secId,
    price: section?.pricePerSeat ?? 0,
  }
}

export default function BookingPanel() {
  const { selectedSeats, deselectSeat, clearSelection } = useBookingStore()
  const totalPrice = useTotalPrice()
  const navigate = useNavigate()

  return (
    <div className="glass-card rounded-2xl p-6 sticky top-24">
      <h2 className="font-heading text-lg font-bold mb-4">Your Selection</h2>

      {selectedSeats.length === 0 ? (
        <p className="text-sm text-[#8a8a9a] py-8 text-center">
          Click seats on the map to add&nbsp;them here
        </p>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {selectedSeats.map((seat) => {
            const info = getSectionInfo(seat.id)
            return (
              <div
                key={seat.id}
                className="flex items-center justify-between rounded-xl bg-[#1a1a2e] px-3 py-2 text-sm"
              >
                <div>
                  <span className="font-medium text-white">{seat.id}</span>
                  <span className="mx-2 text-[#2a2a3a]">·</span>
                  <span className="text-[#8a8a9a]">{info.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-white/80 tabular-nums">
                    ৳{info.price.toLocaleString()}
                  </span>
                  <button
                    onClick={() => deselectSeat(seat.id)}
                    className="text-[#8a8a9a] hover:text-[#e63946] transition-colors"
                    aria-label={`Remove seat ${seat.id}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Divider */}
      <div className="my-4 border-t border-[#2a2a3a]" />

      {/* Total */}
      <div className="flex items-baseline justify-between mb-1">
        <span className="text-sm text-[#8a8a9a]">Total</span>
        <span className="font-heading text-2xl font-bold text-white tabular-nums">
          ৳{totalPrice.toLocaleString()}
        </span>
      </div>
      <p className="text-xs text-[#8a8a9a] mb-5">
        Max 8 seats per booking
      </p>

      {/* Actions */}
      <div className="space-y-2">
        <button
          disabled={selectedSeats.length === 0}
          onClick={() => navigate('/confirm')}
          className="w-full rounded-xl bg-[#e63946] py-3 text-sm font-semibold text-white transition-all hover:bg-[#ff4d5a] disabled:opacity-30 disabled:cursor-not-allowed"
        >
          Confirm Booking
        </button>
        {selectedSeats.length > 0 && (
          <button
            onClick={clearSelection}
            className="w-full rounded-xl border border-[#2a2a3a] py-2.5 text-sm text-[#8a8a9a] transition-colors hover:border-[#e63946] hover:text-white"
          >
            Clear Selection
          </button>
        )}
      </div>
    </div>
  )
}
