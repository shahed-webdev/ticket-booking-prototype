import { useState, useMemo } from 'react'
import { Plus, Trash2, Palette } from 'lucide-react'

interface RowDef {
  rowId: string
  seatCount: number
}

interface SectionDef {
  sectionId: string
  label: string
  color: string
  pricePerSeat: number
  rows: RowDef[]
}

interface SeatPlanEditorProps {
  sections: SectionDef[]
  onChange: (sections: SectionDef[]) => void
}

const PRESET_COLORS = [
  '#FFD700', '#e63946', '#4361ee', '#4cc9f0', '#c0c0c0',
  '#f4a261', '#2a9d8f', '#e76f51', '#9b5de5', '#00bbf9',
]

export default function SeatPlanEditor({ sections, onChange }: SeatPlanEditorProps) {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null)

  const addSection = () => {
    const newSection: SectionDef = {
      sectionId: `SEC${sections.length + 1}`,
      label: `Section ${String.fromCharCode(65 + sections.length)}`,
      color: PRESET_COLORS[sections.length % PRESET_COLORS.length],
      pricePerSeat: 1000,
      rows: [{ rowId: `R1`, seatCount: 10 }],
    }
    onChange([...sections, newSection])
    setExpandedIdx(sections.length)
  }

  const removeSection = (idx: number) => {
    const updated = sections.filter((_, i) => i !== idx)
    onChange(updated)
    if (expandedIdx === idx) setExpandedIdx(null)
  }

  const updateSection = (idx: number, partial: Partial<SectionDef>) => {
    const updated = sections.map((s, i) => (i === idx ? { ...s, ...partial } : s))
    onChange(updated)
  }

  const addRow = (sectionIdx: number) => {
    const section = sections[sectionIdx]
    const newRow: RowDef = {
      rowId: `${section.sectionId}${section.rows.length + 1}`,
      seatCount: section.rows[section.rows.length - 1]?.seatCount ?? 10,
    }
    updateSection(sectionIdx, { rows: [...section.rows, newRow] })
  }

  const removeRow = (sectionIdx: number, rowIdx: number) => {
    const section = sections[sectionIdx]
    if (section.rows.length <= 1) return
    updateSection(sectionIdx, {
      rows: section.rows.filter((_, i) => i !== rowIdx),
    })
  }

  const updateRow = (sectionIdx: number, rowIdx: number, partial: Partial<RowDef>) => {
    const section = sections[sectionIdx]
    const updatedRows = section.rows.map((r, i) => (i === rowIdx ? { ...r, ...partial } : r))
    updateSection(sectionIdx, { rows: updatedRows })
  }

  // ── SVG Preview ──
  const totalSeats = useMemo(
    () => sections.reduce((sum, s) => sum + s.rows.reduce((rs, r) => rs + r.seatCount, 0), 0),
    [sections],
  )

  const svgW = 700
  const svgH = Math.max(350, sections.length * 120 + 140)
  const stageY = 40
  const seatR = 7
  const seatGap = 3
  const rowGap = 4

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-white">Venue Seat Plan</h3>
          <p className="text-sm text-white/40">
            {sections.length} section{sections.length !== 1 ? 's' : ''} · {totalSeats} total seats
          </p>
        </div>
        <button
          type="button"
          onClick={addSection}
          className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-violet-500"
        >
          <Plus className="h-4 w-4" />
          Add Section
        </button>
      </div>

      {/* Section Editors */}
      <div className="space-y-3">
        {sections.map((section, sIdx) => (
          <div
            key={sIdx}
            className="rounded-xl border border-white/10 bg-[#1a1a2e] overflow-hidden"
          >
            {/* Section Header */}
            <div
              className="flex cursor-pointer items-center justify-between px-4 py-3 hover:bg-white/5"
              onClick={() => setExpandedIdx(expandedIdx === sIdx ? null : sIdx)}
            >
              <div className="flex items-center gap-3">
                <div
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: section.color }}
                />
                <span className="font-medium">{section.label}</span>
                <span className="text-sm text-white/40">
                  {section.rows.length} rows · ৳{section.pricePerSeat.toLocaleString()}
                </span>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  removeSection(sIdx)
                }}
                className="rounded p-1 text-white/30 transition hover:bg-red-500/10 hover:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>

            {/* Expanded Section Editor */}
            {expandedIdx === sIdx && (
              <div className="space-y-4 border-t border-white/10 px-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/50">Section ID</label>
                    <input
                      type="text"
                      value={section.sectionId}
                      onChange={(e) => updateSection(sIdx, { sectionId: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-white outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/50">Label</label>
                    <input
                      type="text"
                      value={section.label}
                      onChange={(e) => updateSection(sIdx, { label: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-white outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/50">Price Per Seat (৳)</label>
                    <input
                      type="number"
                      value={section.pricePerSeat}
                      onChange={(e) =>
                        updateSection(sIdx, { pricePerSeat: Math.max(0, Number(e.target.value)) })
                      }
                      min={0}
                      className="w-full rounded-lg border border-white/10 bg-[#12121a] px-3 py-2 text-sm text-white outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/50">
                      <Palette className="mr-1 inline h-3 w-3" />
                      Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={section.color}
                        onChange={(e) => updateSection(sIdx, { color: e.target.value })}
                        className="h-8 w-8 cursor-pointer rounded border-none bg-transparent"
                      />
                      <div className="flex gap-1">
                        {PRESET_COLORS.slice(0, 6).map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => updateSection(sIdx, { color: c })}
                            className={`h-6 w-6 rounded-full border-2 transition ${section.color === c ? 'border-white' : 'border-transparent'}`}
                            style={{ backgroundColor: c }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rows */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-medium text-white/50">Rows</label>
                    <button
                      type="button"
                      onClick={() => addRow(sIdx)}
                      className="flex items-center gap-1 text-xs text-violet-400 transition hover:text-violet-300"
                    >
                      <Plus className="h-3 w-3" /> Add Row
                    </button>
                  </div>
                  <div className="space-y-2">
                    {section.rows.map((row, rIdx) => (
                      <div key={rIdx} className="flex items-center gap-3">
                        <input
                          type="text"
                          value={row.rowId}
                          onChange={(e) => updateRow(sIdx, rIdx, { rowId: e.target.value })}
                          placeholder="Row ID"
                          className="w-24 rounded-lg border border-white/10 bg-[#12121a] px-3 py-1.5 text-sm text-white outline-none focus:border-violet-500"
                        />
                        <input
                          type="number"
                          value={row.seatCount}
                          onChange={(e) =>
                            updateRow(sIdx, rIdx, { seatCount: Math.max(1, Number(e.target.value)) })
                          }
                          min={1}
                          max={30}
                          className="w-20 rounded-lg border border-white/10 bg-[#12121a] px-3 py-1.5 text-sm text-white outline-none focus:border-violet-500"
                        />
                        <span className="text-xs text-white/30">seats</span>
                        {section.rows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeRow(sIdx, rIdx)}
                            className="rounded p-1 text-white/20 transition hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {sections.length === 0 && (
        <div className="rounded-xl border border-dashed border-white/20 py-12 text-center text-white/30">
          No sections yet. Click "Add Section" to start designing your venue.
        </div>
      )}

      {/* Live SVG Preview */}
      {sections.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-medium text-white/60">Live Preview</h4>
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#0d0d15]">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" className="min-w-[500px]">
              {/* Stage */}
              <defs>
                <linearGradient id="previewStageGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#e63946" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#e63946" stopOpacity={0.3} />
                </linearGradient>
              </defs>
              <rect
                x={svgW / 2 - 100}
                y={stageY}
                width={200}
                height={30}
                rx={15}
                fill="url(#previewStageGrad)"
              />
              <text
                x={svgW / 2}
                y={stageY + 19}
                textAnchor="middle"
                fill="white"
                fontSize="11"
                fontWeight="700"
                letterSpacing="3"
              >
                STAGE
              </text>

              {/* Sections */}
              {(() => {
                let currentY = stageY + 60
                return sections.map((section, sIdx) => {
                  const maxSeats = Math.max(...section.rows.map((r) => r.seatCount))
                  const sectionWidth = maxSeats * (seatR * 2 + seatGap)
                  const startX = svgW / 2 - sectionWidth / 2
                  const sectionStartY = currentY

                  // Section label
                  const labelY = sectionStartY - 4
                  const sectionRendered = (
                    <g key={sIdx}>
                      <rect
                        x={svgW / 2 - 55}
                        y={labelY - 14}
                        width={110}
                        height={18}
                        rx={9}
                        fill={section.color}
                        opacity={0.35}
                      />
                      <text
                        x={svgW / 2}
                        y={labelY}
                        textAnchor="middle"
                        fill="white"
                        fontSize="9"
                        fontWeight="600"
                      >
                        {section.label} · ৳{section.pricePerSeat.toLocaleString()}
                      </text>

                      {section.rows.map((row, rIdx) => {
                        const rowY = sectionStartY + 10 + rIdx * (seatR * 2 + rowGap)
                        return (
                          <g key={rIdx}>
                            <text
                              x={startX - 8}
                              y={rowY + seatR + 2}
                              textAnchor="end"
                              fill="#555"
                              fontSize="7"
                            >
                              {row.rowId}
                            </text>
                            {Array.from({ length: row.seatCount }, (_, si) => {
                              const cx = startX + si * (seatR * 2 + seatGap) + seatR
                              const cy = rowY + seatR
                              return (
                                <circle
                                  key={si}
                                  cx={cx}
                                  cy={cy}
                                  r={seatR}
                                  fill={section.color}
                                  opacity={0.7}
                                />
                              )
                            })}
                          </g>
                        )
                      })}
                    </g>
                  )

                  currentY =
                    sectionStartY + 10 + section.rows.length * (seatR * 2 + rowGap) + 25

                  return sectionRendered
                })
              })()}
            </svg>
          </div>
        </div>
      )}
    </div>
  )
}
