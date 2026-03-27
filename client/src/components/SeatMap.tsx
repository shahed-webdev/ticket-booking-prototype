import { useMemo, useState } from 'react'
import { ZoomIn, ZoomOut } from 'lucide-react'
import { useBookingStore } from '../store/bookingStore'
import type { ApiSectionWithSeats } from '../services/api'

interface SeatMapProps {
  sections: ApiSectionWithSeats[]
}

export default function SeatMap({ sections }: SeatMapProps) {
  const { selectedSeats, selectSeat, deselectSeat } = useBookingStore()
  const [zoom, setZoom] = useState(1)
  const [tooltip, setTooltip] = useState<{
    x: number
    y: number
    text: string
  } | null>(null)

  const selectedIds = useMemo(
    () => new Set(selectedSeats.map((s) => s.id)),
    [selectedSeats],
  )

  const activeSections = useMemo(() => {
    const set = new Set<string>()
    selectedSeats.forEach((s) => {
      set.add(s.sectionId)
    })
    return set
  }, [selectedSeats])

  const handleClick = (
    seatId: string,
    seatNumber: number,
    sectionId: string,
    rowId: string,
    status: 'available' | 'booked',
    pricePerSeat: number,
  ) => {
    if (status === 'booked') return
    const isSelected = selectedIds.has(seatId)
    if (isSelected) {
      deselectSeat(seatId)
    } else {
      selectSeat({ id: seatId, number: seatNumber, sectionId, rowId, pricePerSeat })
    }
  }

  /* ─── Layout constants ─── */
  const seatR = 9
  const seatGap = 4
  const rowGap = 6
  const svgW = 900
  const stageY = 60

  // Calculate SVG height dynamically
  const totalRows = sections.reduce((sum, s) => sum + s.rows.length, 0)
  const svgH = Math.max(520, stageY + 80 + totalRows * (seatR * 2 + rowGap) + sections.length * 40 + 60)

  const vbX = (svgW - svgW / zoom) / 2
  const vbY = (svgH - svgH / zoom) / 2
  const vbW = svgW / zoom
  const vbH = svgH / zoom

  return (
    <div className="relative">
      {/* Zoom controls */}
      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <button
          onClick={() => setZoom((z) => Math.min(z + 0.25, 2.5))}
          className="rounded-lg bg-[#1a1a2e] p-2 text-white/70 transition hover:bg-[#2a2a3a] hover:text-white"
          aria-label="Zoom in"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(z - 0.25, 0.5))}
          className="rounded-lg bg-[#1a1a2e] p-2 text-white/70 transition hover:bg-[#2a2a3a] hover:text-white"
          aria-label="Zoom out"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-x-auto rounded-xl">
        <svg
          viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`}
          width="100%"
          className="min-w-[640px]"
          style={{ background: '#0d0d15' }}
        >
          {/* ── SVG Filters ── */}
          <defs>
            <filter id="glow-white" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="stageGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e63946" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#e63946" stopOpacity={0.3} />
            </linearGradient>
            <path
              id="stageArc"
              d={`M ${svgW / 2 - 120} ${stageY + 20} A 120 40 0 0 1 ${svgW / 2 + 120} ${stageY + 20}`}
              fill="none"
            />
          </defs>

          {/* ── Arena boundary ── */}
          <ellipse
            cx={svgW / 2}
            cy={svgH / 2}
            rx={390}
            ry={svgH / 2 - 20}
            fill="none"
            stroke="#2a2a3a"
            strokeWidth="1.5"
            strokeDasharray="8 4"
          />

          {/* ── Stage ── */}
          <rect
            x={svgW / 2 - 130}
            y={stageY}
            width={260}
            height={40}
            rx={20}
            fill="url(#stageGrad)"
          />
          <text>
            <textPath
              href="#stageArc"
              startOffset="50%"
              textAnchor="middle"
              fill="white"
              fontFamily="Syne, sans-serif"
              fontWeight="700"
              fontSize="14"
              letterSpacing="4"
            >
              STAGE
            </textPath>
          </text>

          {/* ── Sections ── */}
          {(() => {
            let currentY = stageY + 80
            return sections.map((section) => {
              const maxSeats = Math.max(...section.rows.map((r) => r.seats.length))
              const sectionWidth = maxSeats * (seatR * 2 + seatGap)
              const sectionStartX = svgW / 2 - sectionWidth / 2
              const sectionStartY = currentY
              const isActive = activeSections.has(section.sectionId)

              const sectionRendered = (
                <g key={section.sectionId}>
                  {/* Section label badge */}
                  <rect
                    x={svgW / 2 - 60}
                    y={sectionStartY - 28}
                    width={120}
                    height={22}
                    rx={11}
                    fill={section.color}
                    opacity={isActive ? 1 : 0.25}
                  />
                  <text
                    x={svgW / 2}
                    y={sectionStartY - 14}
                    textAnchor="middle"
                    fill="white"
                    fontSize="10"
                    fontWeight="600"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {section.label} · ৳{section.pricePerSeat.toLocaleString()}
                  </text>

                  {/* Rows & Seats */}
                  {section.rows.map((row, ri) => {
                    const rowY = sectionStartY + ri * (seatR * 2 + rowGap)
                    return (
                      <g key={row.rowId}>
                        <text
                          x={sectionStartX - 14}
                          y={rowY + seatR + 3}
                          textAnchor="end"
                          fill="#555"
                          fontSize="8"
                          fontFamily="DM Sans, sans-serif"
                        >
                          {row.rowId}
                        </text>

                        {row.seats.map((seat, si) => {
                          const isSelected = selectedIds.has(seat.id)
                          const isBooked = seat.status === 'booked'
                          const cx = sectionStartX + si * (seatR * 2 + seatGap) + seatR
                          const cy = rowY + seatR

                          let fill = section.color
                          let opacity = 0.7
                          let cursor = 'pointer'
                          let filter: string | undefined

                          if (isBooked) {
                            fill = '#333333'
                            opacity = 1
                            cursor = 'not-allowed'
                          } else if (isSelected) {
                            fill = '#ffffff'
                            opacity = 1
                            filter = 'url(#glow-white)'
                          }

                          return (
                            <g key={seat.id}>
                              <circle
                                cx={cx}
                                cy={cy}
                                r={seatR}
                                fill={fill}
                                opacity={opacity}
                                filter={filter}
                                cursor={cursor}
                                onClick={() =>
                                  handleClick(
                                    seat.id,
                                    seat.number,
                                    section.sectionId,
                                    row.rowId,
                                    seat.status,
                                    section.pricePerSeat,
                                  )
                                }
                                onMouseEnter={() =>
                                  setTooltip({
                                    x: cx,
                                    y: cy - seatR - 8,
                                    text: `${seat.id} · ৳${section.pricePerSeat.toLocaleString()}`,
                                  })
                                }
                                onMouseLeave={() => setTooltip(null)}
                                className="transition-all duration-150"
                              />
                              {isBooked && (
                                <>
                                  <line
                                    x1={cx - 4} y1={cy - 4}
                                    x2={cx + 4} y2={cy + 4}
                                    stroke="#555" strokeWidth="1.5"
                                    pointerEvents="none"
                                  />
                                  <line
                                    x1={cx + 4} y1={cy - 4}
                                    x2={cx - 4} y2={cy + 4}
                                    stroke="#555" strokeWidth="1.5"
                                    pointerEvents="none"
                                  />
                                </>
                              )}
                            </g>
                          )
                        })}
                      </g>
                    )
                  })}
                </g>
              )

              currentY = sectionStartY + section.rows.length * (seatR * 2 + rowGap) + 40

              return sectionRendered
            })
          })()}

          {/* ── Tooltip ── */}
          {tooltip && (
            <g>
              <rect
                x={tooltip.x - 55}
                y={tooltip.y - 14}
                width={110}
                height={20}
                rx={6}
                fill="#1a1a2e"
                stroke="#2a2a3a"
                strokeWidth="1"
              />
              <text
                x={tooltip.x}
                y={tooltip.y}
                textAnchor="middle"
                fill="white"
                fontSize="9"
                fontFamily="DM Sans, sans-serif"
              >
                {tooltip.text}
              </text>
            </g>
          )}

          {/* ── Legend ── */}
          <g transform={`translate(${svgW / 2 - 120}, ${svgH - 30})`}>
            {[
              { label: 'Available', color: '#e63946', opacity: 0.7 },
              { label: 'Selected', color: '#ffffff', opacity: 1 },
              { label: 'Booked', color: '#333333', opacity: 1 },
            ].map((item, i) => (
              <g key={item.label} transform={`translate(${i * 85}, 0)`}>
                <circle cx={6} cy={6} r={6} fill={item.color} opacity={item.opacity} />
                <text
                  x={18}
                  y={10}
                  fill="#8a8a9a"
                  fontSize="10"
                  fontFamily="DM Sans, sans-serif"
                >
                  {item.label}
                </text>
              </g>
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}
