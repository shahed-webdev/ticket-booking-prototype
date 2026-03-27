import { Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import Navbar from './components/Navbar'
import EventListPage from './pages/EventListPage'
import EventDetailPage from './pages/EventDetailPage'
import ConfirmationPage from './pages/ConfirmationPage'
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import EventFormPage from './pages/admin/EventFormPage'
import { useAuthStore } from './store/authStore'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore()
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }
  return <>{children}</>
}

function App() {
  const { restoreSession } = useAuthStore()

  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <Routes>
        {/* Customer Routes */}
        <Route
          path="/"
          element={
            <>
              <Navbar />
              <main>
                <EventListPage />
              </main>
            </>
          }
        />
        <Route
          path="/event/:id"
          element={
            <>
              <Navbar />
              <main>
                <EventDetailPage />
              </main>
            </>
          }
        />
        <Route
          path="/confirm/:bookingId"
          element={
            <>
              <Navbar />
              <main>
                <ConfirmationPage />
              </main>
            </>
          }
        />

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/events/new"
          element={
            <ProtectedRoute>
              <EventFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/events/:id/edit"
          element={
            <ProtectedRoute>
              <EventFormPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  )
}

export default App
