import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import {
  fetchDashboardStats,
  fetchAdminEvents,
  type DashboardStats,
  type ApiEvent,
} from '../../services/api'
import {
  LayoutDashboard,
  Calendar,
  Ticket,
  DollarSign,
  Plus,
  LogOut,
  Eye,
  Pencil,
  Trash2,
} from 'lucide-react'
import { deleteEvent } from '../../services/api'

export default function AdminDashboard() {
  const { admin, logout } = useAuthStore()
  const navigate = useNavigate()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [events, setEvents] = useState<ApiEvent[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [statsData, eventsData] = await Promise.all([
        fetchDashboardStats(),
        fetchAdminEvents(),
      ])
      setStats(statsData)
      setEvents(eventsData)
    } catch (err) {
      console.error('Dashboard load error:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete event "${name}"? This cannot be undone.`)) return
    try {
      await deleteEvent(id)
      setEvents((prev) => prev.filter((e) => e._id !== id))
    } catch (err) {
      console.error('Delete error:', err)
    }
  }

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      published: 'bg-emerald-500/20 text-emerald-400',
      draft: 'bg-amber-500/20 text-amber-400',
      cancelled: 'bg-red-500/20 text-red-400',
    }
    return (
      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${colors[status] || 'bg-white/10 text-white/50'}`}>
        {status}
      </span>
    )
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
      {/* Header */}
      <header className="border-b border-white/10 bg-[#12121a] px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <LayoutDashboard className="h-5 w-5 text-violet-400" />
            <h1 className="text-lg font-bold">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-white/50">Welcome, {admin?.name}</span>
            <Link
              to="/"
              className="rounded-lg border border-white/10 px-3 py-1.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              <Eye className="mr-1.5 inline h-3.5 w-3.5" />
              View Site
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-lg border border-red-500/20 px-3 py-1.5 text-sm text-red-400 transition hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* Stats Cards */}
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: 'Total Events',
              value: stats?.totalEvents ?? 0,
              icon: Calendar,
              color: 'from-violet-600 to-indigo-600',
            },
            {
              label: 'Published',
              value: stats?.publishedEvents ?? 0,
              icon: Eye,
              color: 'from-emerald-600 to-teal-600',
            },
            {
              label: 'Total Bookings',
              value: stats?.totalBookings ?? 0,
              icon: Ticket,
              color: 'from-orange-600 to-amber-600',
            },
            {
              label: 'Revenue',
              value: `৳${(stats?.totalRevenue ?? 0).toLocaleString()}`,
              icon: DollarSign,
              color: 'from-pink-600 to-rose-600',
            },
          ].map((card) => (
            <div
              key={card.label}
              className="rounded-xl border border-white/10 bg-[#12121a] p-5"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm text-white/50">{card.label}</span>
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${card.color}`}
                >
                  <card.icon className="h-4 w-4 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Events Table */}
        <div className="rounded-xl border border-white/10 bg-[#12121a]">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <h2 className="text-lg font-semibold">Events</h2>
            <Link
              to="/admin/events/new"
              className="flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition hover:from-violet-500 hover:to-indigo-500"
            >
              <Plus className="h-4 w-4" />
              Create Event
            </Link>
          </div>

          {events.length === 0 ? (
            <div className="py-12 text-center text-white/40">
              No events yet. Create your first event!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10 text-left text-sm text-white/50">
                    <th className="px-6 py-3 font-medium">Event</th>
                    <th className="px-6 py-3 font-medium">Venue</th>
                    <th className="px-6 py-3 font-medium">Date</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Sections</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr
                      key={event._id}
                      className="border-b border-white/5 transition hover:bg-white/5"
                    >
                      <td className="px-6 py-4 font-medium">{event.name}</td>
                      <td className="px-6 py-4 text-sm text-white/60">{event.venue}</td>
                      <td className="px-6 py-4 text-sm text-white/60">
                        {event.date} · {event.time}
                      </td>
                      <td className="px-6 py-4">{statusBadge(event.status)}</td>
                      <td className="px-6 py-4 text-sm text-white/60">
                        {event.venueLayout?.sections.length ?? 0}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/events/${event._id}/edit`}
                            className="rounded-lg p-2 text-white/40 transition hover:bg-white/10 hover:text-white"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(event._id, event.name)}
                            className="rounded-lg p-2 text-white/40 transition hover:bg-red-500/10 hover:text-red-400"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
