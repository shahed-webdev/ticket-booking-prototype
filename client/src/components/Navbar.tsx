import { Link } from 'react-router-dom'
import { Ticket, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useBookingStore } from '../store/bookingStore'

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const selectedSeats = useBookingStore((s) => s.selectedSeats)

  return (
    <nav className="sticky top-0 z-50 border-b border-[#2a2a3a] bg-[#0a0a0f]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-wider font-heading">
          <Ticket className="h-6 w-6 text-[#e63946]" />
          <span>
            TICKET<span className="text-[#e63946]">BOOK</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className="text-sm text-[#8a8a9a] transition-colors hover:text-white"
          >
            Events
          </Link>
          <Link
            to="/"
            className="text-sm text-[#8a8a9a] transition-colors hover:text-white"
          >
            My Tickets
          </Link>
          {selectedSeats.length > 0 && (
            <span className="flex items-center gap-1.5 rounded-full bg-[#e63946]/15 px-3 py-1 text-xs font-medium text-[#e63946]">
              🎟️ {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          className="md:hidden text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#2a2a3a] bg-[#0a0a0f] px-6 py-4 space-y-3 animate-fade-in-up">
          <Link
            to="/"
            className="block text-sm text-[#8a8a9a] hover:text-white"
            onClick={() => setMobileOpen(false)}
          >
            Events
          </Link>
          <Link
            to="/"
            className="block text-sm text-[#8a8a9a] hover:text-white"
            onClick={() => setMobileOpen(false)}
          >
            My Tickets
          </Link>
          {selectedSeats.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e63946]/15 px-3 py-1 text-xs font-medium text-[#e63946]">
              🎟️ {selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      )}
    </nav>
  )
}
