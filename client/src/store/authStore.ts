import { create } from 'zustand'
import { adminLogin, type LoginResponse } from '../services/api'

interface AdminInfo {
  id: string
  name: string
  email: string
}

interface AuthState {
  token: string | null
  admin: AdminInfo | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  restoreSession: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  admin: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null })
    try {
      const data: LoginResponse = await adminLogin(email, password)
      localStorage.setItem('admin_token', data.token)
      localStorage.setItem('admin_info', JSON.stringify(data.admin))
      set({
        token: data.token,
        admin: data.admin,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed'
      set({ error: message, isLoading: false })
      throw err
    }
  },

  logout: () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin_info')
    set({
      token: null,
      admin: null,
      isAuthenticated: false,
      error: null,
    })
  },

  restoreSession: () => {
    const token = localStorage.getItem('admin_token')
    const adminStr = localStorage.getItem('admin_info')
    if (token && adminStr) {
      try {
        const admin = JSON.parse(adminStr)
        set({ token, admin, isAuthenticated: true })
      } catch {
        localStorage.removeItem('admin_token')
        localStorage.removeItem('admin_info')
      }
    }
  },
}))
