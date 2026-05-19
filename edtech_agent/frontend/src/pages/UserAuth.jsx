import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Mail, Lock, ShieldCheck } from 'lucide-react'
import { usersAPI } from '../utils/usersApi'
import { getStoredUser } from '../utils/auth'

export default function UserAuth() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' })

  useEffect(() => {
    if (getStoredUser()) {
      navigate('/', { replace: true })
    }
  }, [navigate])

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (isLogin) {
        const res = await usersAPI.login({ email: form.email, password: form.password })
        localStorage.setItem('user', JSON.stringify(res.data))
        setSuccess('Login successful!')
        navigate('/', { replace: true })
      } else {
        await usersAPI.register({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
        })
        setSuccess('Account created. Please sign in.')
        setIsLogin(true)
        setForm((prev) => ({ ...prev, password: '' }))
      }
    } catch (err) {
      setError(err?.response?.data?.detail || 'Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-[calc(100vh-64px)] overflow-hidden">
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_15%_20%,rgba(99,102,241,0.25),transparent_40%),radial-gradient(circle_at_85%_10%,rgba(236,72,153,0.2),transparent_35%),radial-gradient(circle_at_50%_90%,rgba(34,211,238,0.2),transparent_45%)]" />

      <div className="relative max-w-5xl mx-auto px-4 py-12 md:py-20 grid md:grid-cols-2 gap-10 items-center">
        <div>
          <p className="text-violet-300 text-sm font-semibold tracking-wide uppercase mb-3">Secure Access</p>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-4">
            {isLogin ? 'Welcome back to EduAgent' : 'Create your EduAgent account'}
          </h1>
          <p className="text-slate-300 leading-relaxed max-w-lg">
            {isLogin
              ? 'Sign in to continue your personalized AI learning journey with courses, videos, quizzes, and roadmap support.'
              : 'Sign up in less than a minute and unlock your AI-powered learning dashboard.'}
          </p>

          <div className="mt-8 space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-300" /> Protected learner profiles</div>
            <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-300" /> Role-based access for students, teachers, and admins</div>
            <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-300" /> Quick access to all learning tools after login</div>
          </div>
        </div>

        <div className="rounded-3xl border border-white/15 bg-slate-950/70 backdrop-blur-xl p-6 md:p-8 shadow-2xl shadow-black/40">
          <div className="flex rounded-xl bg-white/5 p-1 mb-6">
            <button
              type="button"
              onClick={() => setIsLogin(true)}
              className={`w-1/2 rounded-lg py-2 text-sm font-semibold transition ${
                isLogin ? 'bg-violet-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsLogin(false)}
              className={`w-1/2 rounded-lg py-2 text-sm font-semibold transition ${
                !isLogin ? 'bg-violet-500 text-white' : 'text-slate-300 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <label className="block">
                <span className="text-sm text-slate-300 mb-1 block">Full Name</span>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/15 bg-white/5">
                  <User size={16} className="text-slate-400" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    className="w-full bg-transparent outline-none text-white"
                    placeholder="Jane Doe"
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span className="text-sm text-slate-300 mb-1 block">Email</span>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/15 bg-white/5">
                <Mail size={16} className="text-slate-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent outline-none text-white"
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <label className="block">
              <span className="text-sm text-slate-300 mb-1 block">Password</span>
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/15 bg-white/5">
                <Lock size={16} className="text-slate-400" />
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent outline-none text-white"
                  placeholder="••••••••"
                />
              </div>
            </label>

            {!isLogin && (
              <label className="block">
                <span className="text-sm text-slate-300 mb-1 block">Role</span>
                <select
                  name="role"
                  value={form.role}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-xl border border-white/15 bg-white/5 text-white outline-none"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            )}

            {error && <p className="text-sm text-rose-300 bg-rose-500/15 border border-rose-400/30 rounded-lg px-3 py-2">{error}</p>}
            {success && <p className="text-sm text-emerald-300 bg-emerald-500/15 border border-emerald-400/30 rounded-lg px-3 py-2">{success}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-semibold py-2.5 hover:opacity-90 transition disabled:opacity-60"
            >
              {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
