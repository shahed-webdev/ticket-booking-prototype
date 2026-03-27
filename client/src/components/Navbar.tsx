import { Link, useLocation } from 'react-router-dom'
import { Ticket, Menu, X, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { useBookingStore } from '../store/bookingStore'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const selectedSeats = useBookingStore((s) => s.selectedSeats)
  const location = useLocation()

  const isActive = (path: string) => location.pathname === path

  return (
    <nav className="sticky top-0 z-50 glass-card border-b border-white/[0.06]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5 sm:px-8">
        {/* Logo */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 transition-opacity hover:opacity-80"
        >
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 shadow-lg shadow-violet-500/25 transition-shadow group-hover:shadow-violet-500/40">
            <Ticket className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-heading text-lg font-bold tracking-tight">
            Ticket<span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Book</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
              isActive('/')
                ? 'bg-white/[0.08] text-white'
                : 'text-white/50 hover:bg-white/[0.04] hover:text-white/80'
            }`}
          >
            Events
          </Link>
          <Link
            to="/"
            className="rounded-lg px-4 py-2 text-sm font-medium text-white/50 transition-all hover:bg-white/[0.04] hover:text-white/80"
          >
            My Tickets
          </Link>

          {selectedSeats.length > 0 && (
            <div className="ml-2 flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3.5 py-1.5 text-xs font-semibold text-violet-300 ring-1 ring-violet-500/20">
              <Sparkles className="h-3 w-3" />
              {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden flex h-9 w-9 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/[0.06] hover:text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.06] bg-[#0d0d16]/95 backdrop-blur-lg px-5 pb-4 pt-3 space-y-1 animate-slide-down">
          <Link
            to="/"
            className={`block rounded-lg px-4 py-2.5 text-sm font-medium transition ${
              isActive('/')
                ? 'bg-white/[0.08] text-white'
                : 'text-white/50 hover:text-white'
            }`}
            onClick={() => setMobileOpen(false)}
          >
            Events
          </Link>
          <Link
            to="/"
            className="block rounded-lg px-4 py-2.5 text-sm font-medium text-white/50 hover:text-white transition"
            onClick={() => setMobileOpen(false)}
          >
            My Tickets
          </Link>
          {selectedSeats.length > 0 && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3.5 py-1.5 text-xs font-semibold text-violet-300 ring-1 ring-violet-500/20">
              <Sparkles className="h-3 w-3" />
              {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}
    </nav>
  )
}
