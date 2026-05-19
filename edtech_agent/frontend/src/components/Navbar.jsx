// src/components/Navbar.jsx
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, MessageSquare, Video, Map, Brain, GraduationCap, UserCircle, LogOut, Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearAuth, getStoredUser } from '../utils/auth'

const links = [
  { to:'/chat',    label:'AI Agent',  icon: MessageSquare },
  { to:'/courses', label:'Courses',   icon: BookOpen },
  { to:'/videos',  label:'Videos',    icon: Video },
  { to:'/roadmap', label:'Roadmap',   icon: Map },
  { to:'/quiz',    label:'Quiz',      icon: Brain },
]

export default function Navbar() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [user, setUser] = useState(getStoredUser())
  const [dropdownOpen, setDropdownOpen] = useState(false)

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser())
    window.addEventListener('storage', syncUser)
    syncUser()
    return () => window.removeEventListener('storage', syncUser)
  }, [pathname])

  const onLogout = () => {
    clearAuth()
    setUser(null)
    setDropdownOpen(false)
    navigate('/auth')
  }

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10 bg-[#0a0a12]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 flex items-center h-16 gap-8">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-white">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
            <GraduationCap size={20} />
          </div>
          <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            EduAgent
          </span>
        </Link>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1 flex-1">
          {links.map(({ to, label, icon: Icon }) => {
            const active = pathname === to
            return (
              <Link key={to} to={to}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${active
                    ? 'bg-violet-500/20 text-violet-400 border border-violet-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}>
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </div>

        {/* Profile Dropdown */}
        <div className="ml-auto flex items-center gap-2 relative">
          {user ? (
            <>
              <button
                type="button"
                className="flex items-center gap-2 px-2 py-1 rounded-full hover:bg-white/10 transition relative focus:outline-none"
                onClick={(e) => {
                  e.preventDefault()
                  setDropdownOpen((v) => !v)
                }}
                aria-label="Profile"
              >
                <UserCircle size={28} className="text-violet-400" />
                <span className="hidden sm:inline text-sm font-medium text-white capitalize">{user.name || 'Student'}</span>
              </button>
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-[#18182a] border border-white/10 rounded-xl shadow-lg z-50 py-2 animate-fade-in max-h-72 overflow-y-auto mb-4" style={{bottom: 'auto'}}>
                  <div className="px-4 py-3 border-b border-white/10">
                    <div className="flex items-center gap-2 mb-1">
                      <UserCircle size={22} className="text-violet-400" />
                      <span className="font-semibold text-white text-base">{user.name || 'Student'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Mail size={14} />
                      <span>{user.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-medium capitalize">{user.role || 'student'}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-sm text-rose-400 hover:bg-rose-500/10 transition rounded-b-xl"
                  >
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
              {/* Click outside to close dropdown */}
              {dropdownOpen && (
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setDropdownOpen(false)}
                  aria-hidden="true"
                />
              )}
            </>
          ) : (
            <Link
              to="/auth"
              className="text-xs px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 font-medium hover:bg-violet-500/25 transition"
            >
              Sign In
            </Link>
          )}
          <span className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_6px_#4ade80]" />
        </div>
      </div>
    </nav>
  )
}
