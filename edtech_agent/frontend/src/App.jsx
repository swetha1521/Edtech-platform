// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Chat from './pages/Chat'
import Courses from './pages/Courses'
import Videos from './pages/Videos'

import Roadmap from './pages/Roadmap'
import Quiz from './pages/Quiz'
import Students from './pages/Students'
import UserAuth from './pages/UserAuth'
import AdminPage from './pages/AdminPage'
import { getStoredUser } from './utils/auth'


function ProtectedAdminRoute({ children }) {
  const user = getStoredUser()
  if (!user) return <Navigate to="/auth" replace />
  if (user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

function ProtectedRoute({ children }) {
  const user = getStoredUser()
  if (!user) return <Navigate to="/auth" replace />
  return children
}

export default function App() {
  return (
    <div className="min-h-screen bg-[#0a0a12] text-slate-200">
      <Navbar />
      <Routes>
        <Route path="/"        element={<Home />} />
        <Route path="/chat"    element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
        <Route path="/videos"  element={<ProtectedRoute><Videos /></ProtectedRoute>} />
        <Route path="/roadmap" element={<ProtectedRoute><Roadmap /></ProtectedRoute>} />
        <Route path="/quiz"    element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
        <Route path="/auth" element={<UserAuth />} />
        <Route path="/admin" element={<ProtectedAdminRoute><AdminPage /></ProtectedAdminRoute>} />
      </Routes>
    </div>
  )
}
