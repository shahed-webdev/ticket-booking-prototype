const API_BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('admin_token')

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers,
  })

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(errorBody.error || `HTTP ${res.status}`)
  }

  return res.json()
}

// ─── Public: Events ───

export interface ApiEvent {
  _id: string
  name: string
  venue: string
  date: string
  time: string
  description: string
  imageUrl: string
  status: string
  venueLayout?: {
    sections: ApiSection[]
  }
}

export interface ApiSection {
  sectionId: string
  label: string
  color: string
  pricePerSeat: number
  rows: ApiRow[]
}

export interface ApiRow {
  rowId: string
  seatCount?: number
  seats?: ApiSeat[]
}

export interface ApiSeat {
  id: string
  sectionId: string
  rowId: string
  number: number
  status: 'available' | 'booked'
}

export interface ApiSectionWithSeats {
  sectionId: string
  label: string
  color: string
  pricePerSeat: number
  rows: {
    rowId: string
    seats: ApiSeat[]
  }[]
}

export function fetchEvents(): Promise<ApiEvent[]> {
  return request<ApiEvent[]>('/events')
}

export function fetchEventById(id: string): Promise<ApiEvent> {
  return request<ApiEvent>(`/events/${id}`)
}

export function fetchSeatAvailability(eventId: string): Promise<ApiSectionWithSeats[]> {
  return request<ApiSectionWithSeats[]>(`/events/${eventId}/seats`)
}

// ─── Public: Bookings ───

export interface CreateBookingPayload {
  eventId: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  seats: { sectionId: string; rowId: string; seatNumber: number }[]
}

export interface ApiBooking {
  _id: string
  eventId: ApiEvent | string
  customerName: string
  customerEmail: string
  customerPhone: string
  seats: { sectionId: string; rowId: string; seatNumber: number }[]
  totalAmount: number
  status: string
  bookedAt: string
}

export function createBooking(payload: CreateBookingPayload): Promise<ApiBooking> {
  return request<ApiBooking>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function fetchBooking(id: string): Promise<ApiBooking> {
  return request<ApiBooking>(`/bookings/${id}`)
}

// ─── Admin: Auth ───

export interface LoginResponse {
  token: string
  admin: { id: string; name: string; email: string }
}

export function adminLogin(email: string, password: string): Promise<LoginResponse> {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

// ─── Admin: Dashboard ───

export interface DashboardStats {
  totalEvents: number
  publishedEvents: number
  totalBookings: number
  totalRevenue: number
}

export function fetchDashboardStats(): Promise<DashboardStats> {
  return request<DashboardStats>('/admin/dashboard')
}

// ─── Admin: Events ───

export function fetchAdminEvents(): Promise<ApiEvent[]> {
  return request<ApiEvent[]>('/admin/events')
}

export function createEvent(data: Partial<ApiEvent>): Promise<ApiEvent> {
  return request<ApiEvent>('/admin/events', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function updateEvent(id: string, data: Partial<ApiEvent>): Promise<ApiEvent> {
  return request<ApiEvent>(`/admin/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  })
}

export function deleteEvent(id: string): Promise<{ message: string }> {
  return request<{ message: string }>(`/admin/events/${id}`, {
    method: 'DELETE',
  })
}

// ─── Admin: Bookings ───

export function fetchAdminBookings(eventId?: string): Promise<ApiBooking[]> {
  const query = eventId ? `?eventId=${eventId}` : ''
  return request<ApiBooking[]>(`/admin/bookings${query}`)
}
