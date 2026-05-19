// src/pages/Roadmap.jsx
import { useState } from 'react'
import { Map, Loader, ChevronDown, ChevronUp, ExternalLink, Briefcase } from 'lucide-react'
import { roadmapAPI } from '../utils/api'

const TOPICS  = ['Machine Learning', 'Deep Learning', 'Web Development', 'Data Science', 'NLP', 'Computer Vision', 'DevOps', 'Python', 'React', 'PyTorch', 'TensorFlow']
const LEVELS  = ['beginner', 'intermediate', 'advanced']
const phaseColors = ['from-violet-500','from-blue-500','from-cyan-500','from-teal-500','from-green-500','from-amber-500']

export default function Roadmap() {
  const [topic,    setTopic]    = useState('')
  const [level,    setLevel]    = useState('beginner')
  const [roadmap,  setRoadmap]  = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [expanded, setExpanded] = useState({})

  const generate = async () => {
    if (!topic.trim()) return
    setLoading(true)
    setRoadmap(null)
    try {
      const { data } = await roadmapAPI.generate(topic, level)
      setRoadmap(data)
      // Expand first phase by default
      if (data.phases?.length) setExpanded({ 0: true })
    } catch { alert('Failed to generate roadmap. Check your OpenAI API key.') }
    setLoading(false)
  }

  const toggle = (i) => setExpanded(prev => ({ ...prev, [i]: !prev[i] }))

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold text-white mb-2">Learning Roadmap</h1>
      <p className="text-slate-400 mb-8">AI-generated step-by-step learning path personalized for you</p>

      {/* Controls */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="flex-1 min-w-56">
          <input list="topics" value={topic} onChange={e => setTopic(e.target.value)}
            placeholder="Enter topic (e.g. Machine Learning)"
            className="w-full px-4 py-3 rounded-xl bg-white/6 border border-white/15 text-slate-200 placeholder-slate-500 text-sm outline-none focus:border-violet-500/50" />
          <datalist id="topics">
            {TOPICS.map(t => <option key={t} value={t} />)}
          </datalist>
        </div>
        <select value={level} onChange={e => setLevel(e.target.value)}
          className="px-4 py-3 rounded-xl bg-white/6 border border-white/15 text-slate-200 text-sm outline-none focus:border-violet-500/50 capitalize">
          {LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>)}
        </select>
        <button onClick={generate} disabled={loading || !topic.trim()}
          className="flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 disabled:opacity-40 transition-colors">
          {loading ? <Loader size={16} className="animate-spin" /> : <Map size={16} />}
          {loading ? 'Generating...' : 'Generate Roadmap'}
        </button>
      </div>

      {/* Topic chips */}
      <div className="flex flex-wrap gap-2 mb-10">
        {TOPICS.map(t => (
          <button key={t} onClick={() => setTopic(t)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
              ${topic===t ? 'border-violet-500/60 bg-violet-500/15 text-violet-400' : 'border-white/10 text-slate-500 hover:text-white hover:border-white/25'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Roadmap output */}
      {roadmap && (
        <div className="animate-fadeIn">
          {/* Header */}
          <div className="p-6 rounded-2xl border border-violet-500/30 bg-violet-500/10 mb-6">
            <h2 className="text-2xl font-bold text-white mb-1">{roadmap.topic} Roadmap</h2>
            <p className="text-slate-400 text-sm">
              {roadmap.total_weeks} weeks total · Level: <span className="text-violet-400 capitalize">{level}</span>
            </p>
            {roadmap.career_paths?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {roadmap.career_paths.map(cp => (
                  <span key={cp} className="flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 text-slate-300 text-xs">
                    <Briefcase size={11} /> {cp}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Phases */}
          <div className="space-y-4 mb-6">
            {roadmap.phases?.map((phase, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-white/4 overflow-hidden">
                <button onClick={() => toggle(i)} className="w-full flex items-center gap-4 p-5 text-left hover:bg-white/4 transition-colors">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${phaseColors[i%phaseColors.length]} to-indigo-600 flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                    {phase.phase}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-white">{phase.title}</div>
                    <div className="text-xs text-slate-500 mt-0.5">{phase.duration}</div>
                  </div>
                  {expanded[i] ? <ChevronUp size={18} className="text-slate-500" /> : <ChevronDown size={18} className="text-slate-500" />}
                </button>

                {expanded[i] && (
                  <div className="px-5 pb-5 border-t border-white/8">
                    {/* Skills */}
                    {phase.skills?.length > 0 && (
                      <div className="mt-4 mb-4">
                        <p className="text-xs text-slate-500 font-medium mb-2">SKILLS YOU'LL LEARN</p>
                        <div className="flex flex-wrap gap-2">
                          {phase.skills.map(s => (
                            <span key={s} className="px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs">{s}</span>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Resources */}
                    {phase.resources?.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs text-slate-500 font-medium mb-2">RESOURCES</p>
                        <div className="space-y-2">
                          {phase.resources.map((r, j) => (
                            <a key={j} href={r.url} target="_blank" rel="noreferrer"
                              className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/8 border border-white/8 hover:border-white/15 transition-all group">
                              <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0
                                ${r.type==='video' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/20 text-blue-400'}`}>
                                {r.type==='video' ? '▶' : '📘'}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm text-white font-medium truncate group-hover:text-violet-300 transition-colors">{r.title}</div>
                                <div className="text-xs text-slate-500">{r.platform || r.channel}</div>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                {r.free && <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-400 border border-green-500/20">FREE</span>}
                                <ExternalLink size={13} className="text-slate-500 group-hover:text-violet-400 transition-colors" />
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    {/* Project */}
                    {phase.project && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                        <p className="text-xs text-amber-400 font-medium mb-1">🛠 MINI PROJECT</p>
                        <p className="text-sm text-slate-300">{phase.project}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Final project */}
          {roadmap.final_project && (
            <div className="p-5 rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-900/30 to-indigo-900/30">
              <p className="text-xs text-violet-400 font-semibold mb-1">🚀 CAPSTONE PROJECT</p>
              <p className="text-white font-medium">{roadmap.final_project}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
