// src/pages/Courses.jsx
import { useState, useEffect } from 'react'
import { Search, Star, Clock, Users, ExternalLink, Filter, PlusCircle, X, Upload } from 'lucide-react'
import { coursesAPI } from '../utils/api'
import { getStoredUser } from '../utils/auth'

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Advanced']
const CATS   = ['All', 'Programming', 'ML/AI', 'Deep Learning', 'Data Science', 'Web Dev', 'NLP', 'DevOps', 'Database', 'Generative AI']
const levelColor = { Beginner:'text-green-400 bg-green-400/10 border-green-400/20', Intermediate:'text-amber-400 bg-amber-400/10 border-amber-400/20', Advanced:'text-red-400 bg-red-400/10 border-red-400/20' }

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [query,   setQuery]   = useState('')
  const [level,   setLevel]   = useState('All')
  const [cat,     setCat]     = useState('All')
  const [showCreate, setShowCreate] = useState(false)
  const [creating, setCreating] = useState(false)
  const [autoCreating, setAutoCreating] = useState(false)
  const [createError, setCreateError] = useState('')
  const [uploadFile, setUploadFile] = useState(null)
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [regenerating, setRegenerating] = useState(false)
  const [regenerateError, setRegenerateError] = useState('')
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Programming',
    level: 'Beginner',
    duration: 'Self-paced',
    platform: 'User Submitted',
    url: '',
    thumbnail: '',
    tags: '',
  })
  const user = getStoredUser()

  const buildFallbackModules = (course) => {
    const title = course?.title || 'Uploaded Course'
    return [
      {
        module_no: 1,
        title: `${title} - Foundations`,
        objectives: ['Understand core concepts', 'Set up basics and prerequisites'],
        lessons: ['Introduction', 'Core concepts', 'Quick practice'],
      },
      {
        module_no: 2,
        title: `${title} - Practice`,
        objectives: ['Apply concepts with examples', 'Build confidence with exercises'],
        lessons: ['Guided exercises', 'Mini tasks', 'Troubleshooting'],
      },
      {
        module_no: 3,
        title: `${title} - Project`,
        objectives: ['Complete a small project', 'Plan next learning steps'],
        lessons: ['Project walkthrough', 'Final checklist', 'Next roadmap'],
      },
    ]
  }

  const getCourseModules = (course) => {
    if (Array.isArray(course?.modules) && course.modules.length > 0) return course.modules
    return buildFallbackModules(course)
  }

  const fetchCourses = async () => {
    setLoading(true)
    try {
      let data
      if (query.trim()) {
        const r = await coursesAPI.search(query, {
          level:    level !== 'All' ? level : undefined,
          category: cat   !== 'All' ? cat   : undefined,
        })
        data = r.data
      } else {
        const r = await coursesAPI.getAll({
          level:    level !== 'All' ? level : undefined,
          category: cat   !== 'All' ? cat   : undefined,
        })
        data = r.data
      }
      setCourses(data)
    } catch { setCourses([]) }
    setLoading(false)
  }

  useEffect(() => { fetchCourses() }, [level, cat])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchCourses()
  }

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    if (!user) return
    setCreateError('')
    setCreating(true)

    try {
      await coursesAPI.create({
        ...form,
        tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
        user_id: user._id,
        email: user.email,
        name: user.name,
        free: true,
      })

      setForm({
        title: '',
        description: '',
        category: 'Programming',
        level: 'Beginner',
        duration: 'Self-paced',
        platform: 'User Submitted',
        url: '',
        thumbnail: '',
        tags: '',
      })
      setShowCreate(false)
      fetchCourses()
    } catch (err) {
      setCreateError(err?.response?.data?.detail || 'Failed to create course')
    } finally {
      setCreating(false)
    }
  }

  const handleAutoCreateFromFile = async () => {
    if (!user || !uploadFile) return
    setCreateError('')
    setAutoCreating(true)

    try {
      const data = new FormData()
      data.append('file', uploadFile)
      data.append('user_id', user._id || '')
      data.append('email', user.email || '')
      data.append('name', user.name || '')

      await coursesAPI.createFromFile(data)
      setUploadFile(null)
      setShowCreate(false)
      fetchCourses()
    } catch (err) {
      setCreateError(err?.response?.data?.detail || 'Failed to create course from file')
    } finally {
      setAutoCreating(false)
    }
  }

  const handleRegenerateCourse = async () => {
    if (!selectedCourse?.id) return
    setRegenerateError('')
    setRegenerating(true)
    try {
      const { data } = await coursesAPI.regenerate(selectedCourse.id)
      setSelectedCourse(data)
      setCourses((prev) => prev.map((c) => (c.id === data.id ? data : c)))
    } catch (err) {
      setRegenerateError(err?.response?.data?.detail || 'Failed to regenerate this course')
    } finally {
      setRegenerating(false)
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Free Courses</h1>
          <p className="text-slate-400">Hand-picked 100% free courses from top platforms + user onboarded courses</p>
        </div>
        {user && (
          <button
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/30 transition"
          >
            <PlusCircle size={16} /> Create Course
          </button>
        )}
      </div>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#131326] p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Onboard a New Course</h2>
              <button onClick={() => setShowCreate(false)} className="text-slate-400 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleCreateCourse} className="grid sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2 rounded-lg border border-white/10 bg-white/5 p-3">
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-white">Auto create from file</p>
                    <p className="text-xs text-slate-400">Upload notes, syllabus, docs, code, or text file and generate course details automatically.</p>
                  </div>
                  <button
                    type="button"
                    disabled={!uploadFile || autoCreating}
                    onClick={handleAutoCreateFromFile}
                    className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-violet-500/20 border border-violet-500/30 text-violet-300 hover:bg-violet-500/30 disabled:opacity-60"
                  >
                    <Upload size={14} /> {autoCreating ? 'Generating...' : 'Upload & Auto Create'}
                  </button>
                </div>
                <input
                  type="file"
                  onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                  className="mt-3 w-full text-sm text-slate-300 file:mr-3 file:px-3 file:py-1.5 file:rounded-md file:border-0 file:bg-violet-500/20 file:text-violet-300"
                />
                {uploadFile && <p className="mt-2 text-xs text-emerald-300">Selected: {uploadFile.name}</p>}
              </div>

              <div className="sm:col-span-2 text-xs text-slate-500">Or fill manually below</div>

              <input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Course title" required className="sm:col-span-2 px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />
              <input value={form.platform} onChange={(e) => setForm((p) => ({ ...p, platform: e.target.value }))} placeholder="Platform" className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />
              <input value={form.duration} onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))} placeholder="Duration" className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />
              <select value={form.level} onChange={(e) => setForm((p) => ({ ...p, level: e.target.value }))} className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none">
                <option className="bg-[#131326]">Beginner</option>
                <option className="bg-[#131326]">Intermediate</option>
                <option className="bg-[#131326]">Advanced</option>
              </select>
              <input value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} placeholder="Category" className="px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />
              <input value={form.url} onChange={(e) => setForm((p) => ({ ...p, url: e.target.value }))} placeholder="Course URL" className="sm:col-span-2 px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />
              <input value={form.thumbnail} onChange={(e) => setForm((p) => ({ ...p, thumbnail: e.target.value }))} placeholder="Thumbnail URL (optional)" className="sm:col-span-2 px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />
              <input value={form.tags} onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))} placeholder="Tags (comma separated)" className="sm:col-span-2 px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />
              <textarea value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Short description" rows={3} className="sm:col-span-2 px-3 py-2 rounded-lg bg-white/5 border border-white/15 text-slate-200 outline-none" />

              {createError && <p className="sm:col-span-2 text-sm text-rose-400">{createError}</p>}

              <div className="sm:col-span-2 flex justify-end gap-2 mt-1">
                <button type="button" onClick={() => setShowCreate(false)} className="px-4 py-2 rounded-lg border border-white/15 text-slate-300 hover:bg-white/5">Cancel</button>
                <button type="submit" disabled={creating} className="px-4 py-2 rounded-lg bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/35 disabled:opacity-60">
                  {creating ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="w-full max-w-3xl rounded-2xl border border-white/15 bg-[#131326] p-5 max-h-[85vh] overflow-y-auto">
            {(() => {
              const modalDescription = (selectedCourse.description || '').trim() || 'Course generated from your uploaded material. Review the module-wise plan below.'
              const modalModules = getCourseModules(selectedCourse)
              return (
                <>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl font-bold text-white">{selectedCourse.title}</h2>
                <p className="text-sm text-slate-400 mt-1">{selectedCourse.category} • {selectedCourse.level} • {selectedCourse.duration || 'Self-paced'}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRegenerateCourse}
                  disabled={regenerating}
                  className="px-3 py-1.5 rounded-lg bg-violet-500/20 border border-violet-500/30 text-violet-300 text-xs font-medium hover:bg-violet-500/30 disabled:opacity-60"
                >
                  {regenerating ? 'Regenerating...' : 'Regenerate'}
                </button>
                <button type="button" onClick={() => setSelectedCourse(null)} className="text-slate-400 hover:text-white">
                  <X size={18} />
                </button>
              </div>
            </div>

            {regenerateError && (
              <div className="mb-3 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {regenerateError}
              </div>
            )}

            <div className="mb-4 rounded-lg border border-white/10 bg-black/20 p-3">
              <p className="text-sm text-slate-300">{modalDescription}</p>
            </div>

            {Array.isArray(modalModules) && modalModules.length > 0 && (
              <div className="mb-4 rounded-lg border border-white/10 bg-black/20 p-3">
                <div className="text-sm text-white font-semibold mb-2">Module-wise Course</div>
                <div className="space-y-3">
                  {modalModules.map((m, i) => (
                    <div key={m.module_no || i} className="rounded-lg border border-white/10 p-3 bg-white/5">
                      <div className="text-sm font-semibold text-violet-300 mb-2">Module {m.module_no || (i + 1)}: {m.title}</div>
                      {Array.isArray(m.objectives) && m.objectives.length > 0 && (
                        <div className="mb-2">
                          <div className="text-xs text-slate-400 font-semibold mb-1">Objectives</div>
                          <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                            {m.objectives.map((o, idx) => <li key={idx}>{o}</li>)}
                          </ul>
                        </div>
                      )}
                      {Array.isArray(m.lessons) && m.lessons.length > 0 && (
                        <div>
                          <div className="text-xs text-slate-400 font-semibold mb-1">Lessons</div>
                          <ul className="list-disc pl-4 text-xs text-slate-300 space-y-1">
                            {m.lessons.map((l, idx) => <li key={idx}>{l}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(selectedCourse.recommended_videos) && selectedCourse.recommended_videos.length > 0 && (
              <div className="rounded-lg border border-white/10 bg-black/20 p-3">
                <div className="text-sm text-white font-semibold mb-2">Recommended Videos</div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {selectedCourse.recommended_videos.map((v, i) => (
                    <a key={v.id || i} href={v.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-violet-900/30 transition">
                      <img src={v.thumbnail} alt={v.title} className="w-16 h-10 object-cover rounded-md" />
                      <div className="min-w-0">
                        <div className="text-xs text-white font-medium truncate">{v.title}</div>
                        <div className="text-xs text-slate-400 truncate">{v.channel}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
                </>
              )
            })()}
          </div>
        </div>
      )}

      {/* Search bar */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-white/6 border border-white/15 focus-within:border-violet-500/50 transition-colors">
          <Search size={18} className="text-slate-500 flex-shrink-0" />
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search Python, TensorFlow, React..."
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500 outline-none" />
        </div>
        <button type="submit" className="px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors">
          Search
        </button>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        <div className="flex items-center gap-1 mr-2 text-slate-500 text-sm"><Filter size={14}/> Level:</div>
        {LEVELS.map(l => (
          <button key={l} onClick={() => setLevel(l)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
              ${level === l ? 'border-violet-500/60 bg-violet-500/15 text-violet-400' : 'border-white/10 text-slate-400 hover:text-white hover:border-white/25'}`}>
            {l}
          </button>
        ))}
        <div className="flex items-center gap-1 mx-2 text-slate-500 text-sm">Category:</div>
        {CATS.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
              ${cat === c ? 'border-violet-500/60 bg-violet-500/15 text-violet-400' : 'border-white/10 text-slate-400 hover:text-white hover:border-white/25'}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-56 rounded-2xl bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-20 text-slate-500">No courses found. Try a different search.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map(c => {
            const openUrl = c.url || c?.recommended_videos?.[0]?.url || ''
            return (
            <div key={c.id} className="group flex flex-col rounded-2xl border border-white/10 bg-white/4 hover:bg-white/7 hover:border-white/20 transition-all overflow-hidden">
              {/* Thumbnail */}
              <div className="relative h-40 bg-gradient-to-br from-violet-900/40 to-indigo-900/40 overflow-hidden">
                {c.thumbnail ? (
                  <img src={c.thumbnail} alt={c.title} className="w-full h-full object-cover opacity-70 group-hover:opacity-90 group-hover:scale-105 transition-all duration-500" />
                ) : (
                  <div className="w-full h-full grid place-items-center text-slate-400 text-sm">No thumbnail</div>
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-black/60 text-white">{c.platform}</span>
                  {c.free && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-green-500/80 text-white">FREE</span>}
                  {c.source === 'user' && <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/80 text-white">USER</span>}
                </div>
                <span className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-semibold border ${levelColor[c.level] || levelColor.Beginner}`}>
                  {c.level}
                </span>
              </div>

              {/* Content */}
              <div className="flex flex-col flex-1 p-4">
                <div className="text-xs text-violet-400 font-medium mb-1">{c.category}</div>
                <h3 className="font-bold text-white text-sm mb-2 leading-snug">{c.title}</h3>
                <div className="flex items-center gap-4 text-xs text-slate-500 mb-4 mt-auto">
                  <span className="flex items-center gap-1"><Star size={12} className="text-amber-400" /> {Number(c.rating || 0).toFixed(1)}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {c.duration || 'Self-paced'}</span>
                  <span className="flex items-center gap-1"><Users size={12} /> {((Number(c.enrolled || 0))/1000).toFixed(0)}k</span>
                </div>
                {openUrl ? (
                  <a href={openUrl} target="_blank" rel="noreferrer"
                    className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-violet-600/20 border border-violet-500/30 text-violet-400 text-sm font-medium hover:bg-violet-600/40 transition-colors">
                    <ExternalLink size={14} /> Enroll Free
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedCourse(c)}
                    className="flex items-center justify-center gap-2 w-full py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-sm font-medium hover:bg-emerald-500/30 transition-colors"
                    title="Open generated module-wise course"
                  >
                    <ExternalLink size={14} /> Open Course
                  </button>
                )}

                {Array.isArray(c.modules) && c.modules.length > 0 && (
                  <div className="mt-4 rounded-lg border border-white/10 bg-black/20 p-3">
                    <div className="text-xs text-slate-300 font-semibold mb-2">Course Modules</div>
                    <div className="space-y-1.5">
                      {c.modules.slice(0, 4).map((m, i) => (
                        <div key={m.module_no || i} className="text-xs text-slate-400">
                          <span className="text-violet-300 font-medium">Module {m.module_no || (i + 1)}:</span> {m.title}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recommended Videos */}
                {Array.isArray(c.recommended_videos) && c.recommended_videos.length > 0 && (
                  <div className="mt-4">
                    <div className="text-xs text-slate-400 font-semibold mb-2">Recommended Videos</div>
                    <div className="flex flex-col gap-2">
                      {c.recommended_videos.map((v, i) => (
                        <a key={v.id || i} href={v.url} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-2 rounded-lg bg-black/30 border border-white/10 hover:bg-violet-900/30 transition">
                          <img src={v.thumbnail} alt={v.title} className="w-16 h-10 object-cover rounded-md" />
                          <div className="flex-1">
                            <div className="text-xs text-white font-medium line-clamp-1">{v.title}</div>
                            <div className="text-xs text-slate-400">{v.channel} &middot; {v.duration}</div>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  )
}
