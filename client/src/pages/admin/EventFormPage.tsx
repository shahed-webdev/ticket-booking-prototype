import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useEffect } from 'react'
import { createEvent, updateEvent, fetchEventById } from '../../services/api'
import SeatPlanEditor from './SeatPlanEditor'
import { ArrowLeft, Save } from 'lucide-react'

interface SectionDef {
  sectionId: string
  label: string
  color: string
  pricePerSeat: number
  rows: { rowId: string; seatCount: number }[]
}

export default function EventFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [venue, setVenue] = useState('')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [status, setStatus] = useState<'draft' | 'published'>('draft')
  const [sections, setSections] = useState<SectionDef[]>([])
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(isEdit)
  const [error, setError] = useState<string | null>(null)

  // Load existing event for editing
  useEffect(() => {
    if (isEdit && id) {
      fetchEventById(id)
        .then((event) => {
          setName(event.name)
          setVenue(event.venue)
          setDate(event.date)
          setTime(event.time)
          setDescription(event.description)
          setImageUrl(event.imageUrl)
          setStatus(event.status as 'draft' | 'published')
          setSections(event.venueLayout?.sections ?? [])
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false))
    }
  }, [id, isEdit])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (sections.length === 0) {
      setError('Please add at least one section to the seat plan')
      return
    }

    setSaving(true)
    try {
      const payload = {
        name,
        venue,
        date,
        time,
        description,
        imageUrl,
        status,
        venueLayout: { sections },
      }

      if (isEdit && id) {
        await updateEvent(id, payload)
      } else {
        await createEvent(payload)
      }
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save event')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a0f]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <header className="border-b border-white/10 bg-[#12121a] px-6 py-4">
        <div className="mx-auto flex max-w-4xl items-center gap-4">
          <button
            onClick={() => navigate('/admin/dashboard')}
            className="rounded-lg p-2 text-white/50 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold">
            {isEdit ? 'Edit Event' : 'Create New Event'}
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-8">
        {error && (
          <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Event Details */}
          <div className="rounded-xl border border-white/10 bg-[#12121a] p-6">
            <h2 className="mb-5 text-lg font-semibold">Event Details</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-white/70">
                  Event Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Arctic Monkeys Live"
                  className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-violet-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-white/70">Venue *</label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  required
                  placeholder="National Stadium, Dhaka"
                  className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-white/70">Date *</label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  placeholder="April 12, 2025"
                  className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-white/70">Time *</label>
                <input
                  type="text"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  required
                  placeholder="8:00 PM"
                  className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-violet-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-white/70">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="Describe the event..."
                  className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-white/70">Image URL</label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-4 py-2.5 text-white placeholder-white/30 outline-none transition focus:border-violet-500"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-white/70">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
                  className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-4 py-2.5 text-white outline-none transition focus:border-violet-500"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </div>
          </div>

          {/* Seat Plan Editor */}
          <div className="rounded-xl border border-white/10 bg-[#12121a] p-6">
            <SeatPlanEditor sections={sections} onChange={setSections} />
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => navigate('/admin/dashboard')}
              className="rounded-lg border border-white/10 px-6 py-2.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
            </button>
          </div>
        </form>
      </main>
    </div>
  )
}
