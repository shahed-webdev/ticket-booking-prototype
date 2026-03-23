import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import EventListPage from './pages/EventListPage'
import EventDetailPage from './pages/EventDetailPage'
import ConfirmationPage from './pages/ConfirmationPage'

function App() {
  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<EventListPage />} />
          <Route path="/event/:id" element={<EventDetailPage />} />
          <Route path="/confirm" element={<ConfirmationPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
