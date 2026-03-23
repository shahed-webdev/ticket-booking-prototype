import type { VenueLayout, SeatStatus } from '../types'

/**
 * Deterministic pseudo-random: marks ~30 % of seats as "booked"
 * using a simple seed-hash so the layout is stable across reloads.
 */
function seedStatus(sectionId: string, rowIdx: number, seatNum: number): SeatStatus {
  const hash = (sectionId.charCodeAt(0) * 31 + rowIdx * 17 + seatNum * 13) % 100
  return hash < 30 ? 'booked' : 'available'
}

function buildRows(
  sectionId: string,
  rowCount: number,
  seatsPerRow: number,
): { id: string; seats: { id: string; number: number; status: SeatStatus }[] }[] {
  return Array.from({ length: rowCount }, (_, ri) => {
    const rowLabel = `${sectionId}${ri + 1}`
    return {
      id: rowLabel,
      seats: Array.from({ length: seatsPerRow }, (_, si) => ({
        id: `${sectionId}-${ri + 1}-${si + 1}`,
        number: si + 1,
        status: seedStatus(sectionId, ri, si + 1),
      })),
    }
  })
}

export const seatMap: VenueLayout = {
  sections: [
    {
      id: 'VIP',
      label: 'VIP Front',
      color: '#FFD700',
      pricePerSeat: 8000,
      rows: buildRows('VIP', 2, 8),
    },
    {
      id: 'A',
      label: 'Section A',
      color: '#e63946',
      pricePerSeat: 3500,
      rows: buildRows('A', 4, 12),
    },
    {
      id: 'B',
      label: 'Section B',
      color: '#4361ee',
      pricePerSeat: 2000,
      rows: buildRows('B', 4, 14),
    },
  ],
}
