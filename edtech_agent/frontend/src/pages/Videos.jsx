// src/pages/Videos.jsx
import { useState } from 'react'
import { Search, Play, Eye, Clock, ExternalLink } from 'lucide-react'
import { youtubeAPI } from '../utils/api'

const POPULAR = ['Python tutorial','TensorFlow beginner','PyTorch deep learning','Machine learning','React full course','SQL database']

const STATIC_VIDEOS = [
  {
    id: 'py-full-course',
    title: 'Python Full Course for Beginners',
    channel: 'Programming with Mosh',
    views: '16M',
    published: '3 years ago',
    duration: '6:14:07',
    url: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
    embed_url: 'https://www.youtube.com/embed/_uQrJ0TkZlc',
    thumbnail: 'https://img.youtube.com/vi/_uQrJ0TkZlc/hqdefault.jpg',
  },
  {
    id: 'react-course',
    title: 'React Course - Beginner to Advanced',
    channel: 'freeCodeCamp.org',
    views: '4.8M',
    published: '2 years ago',
    duration: '11:55:27',
    url: 'https://www.youtube.com/watch?v=bMknfKXIFA8',
    embed_url: 'https://www.youtube.com/embed/bMknfKXIFA8',
    thumbnail: 'https://img.youtube.com/vi/bMknfKXIFA8/hqdefault.jpg',
  },
  {
    id: 'ml-course',
    title: 'Machine Learning for Everybody',
    channel: 'freeCodeCamp.org',
    views: '1.2M',
    published: '1 year ago',
    duration: '4:00:52',
    url: 'https://www.youtube.com/watch?v=i_LwzRVP7bg',
    embed_url: 'https://www.youtube.com/embed/i_LwzRVP7bg',
    thumbnail: 'https://img.youtube.com/vi/i_LwzRVP7bg/hqdefault.jpg',
  },
  {
    id: 'sql-course',
    title: 'SQL Tutorial - Full Database Course',
    channel: 'freeCodeCamp.org',
    views: '11M',
    published: '4 years ago',
    duration: '4:20:38',
    url: 'https://www.youtube.com/watch?v=HXV3zeQKqGY',
    embed_url: 'https://www.youtube.com/embed/HXV3zeQKqGY',
    thumbnail: 'https://img.youtube.com/vi/HXV3zeQKqGY/hqdefault.jpg',
  },
  {
    id: 'pytorch-course',
    title: 'PyTorch for Deep Learning & Machine Learning',
    channel: 'freeCodeCamp.org',
    views: '1.5M',
    published: '2 years ago',
    duration: '25:16:39',
    url: 'https://www.youtube.com/watch?v=V_xro1bcAuA',
    embed_url: 'https://www.youtube.com/embed/V_xro1bcAuA',
    thumbnail: 'https://img.youtube.com/vi/V_xro1bcAuA/hqdefault.jpg',
  },
  {
    id: 'tensorflow-course',
    title: 'TensorFlow 2.0 Complete Course',
    channel: 'edureka!',
    views: '2.3M',
    published: '3 years ago',
    duration: '5:24:00',
    url: 'https://www.youtube.com/watch?v=tPYj3fFJGjk',
    embed_url: 'https://www.youtube.com/embed/tPYj3fFJGjk',
    thumbnail: 'https://img.youtube.com/vi/tPYj3fFJGjk/hqdefault.jpg',
  },
]

export default function Videos() {
  const [videos,   setVideos]   = useState(STATIC_VIDEOS)
  const [loading,  setLoading]  = useState(false)
  const [query,    setQuery]    = useState('')
  const [active,   setActive]   = useState(null)   // currently playing video
  const [searched, setSearched] = useState(false)

  const search = async (q) => {
    const term = q || query
    if (!term.trim()) return
    setLoading(true)
    setSearched(true)
    setActive(null)
    try {
      const { data } = await youtubeAPI.search(term, null, 9)
      setVideos(data.videos?.length ? data.videos : STATIC_VIDEOS)
    } catch { setVideos(STATIC_VIDEOS) }
    setLoading(false)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold text-white mb-2">Video Tutorials</h1>
      <p className="text-slate-400 mb-8">Live YouTube search — best free tutorials for any topic</p>

      {/* Search */}
      <form onSubmit={e => { e.preventDefault(); search() }} className="flex gap-3 mb-6">
        <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-xl bg-white/6 border border-white/15 focus-within:border-violet-500/50 transition-colors">
          <Search size={18} className="text-slate-500" />
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search any topic — Python, TensorFlow, PyTorch..."
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-500 outline-none" />
        </div>
        <button type="submit" className="px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-medium hover:bg-violet-500 transition-colors flex items-center gap-2">
          <Search size={16} /> Search
        </button>
      </form>

      {/* Popular chips */}
      {!searched && (
        <div className="mb-10">
          <p className="text-xs text-slate-500 mb-3 font-medium">POPULAR SEARCHES</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map(t => (
              <button key={t} onClick={() => { setQuery(t); search(t) }}
                className="px-4 py-2 rounded-full border border-white/10 bg-white/5 text-slate-300 text-sm hover:border-violet-500/40 hover:text-violet-300 hover:bg-violet-500/10 transition-all">
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Video player */}
      {active && (
        <div className="mb-8 rounded-2xl overflow-hidden border border-white/10 bg-black animate-fadeIn">
          <div className="aspect-video">
            <iframe
              src={`${active.embed_url}?autoplay=1`}
              title={active.title}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <div className="p-4 flex items-start justify-between gap-4">
            <div>
              <h2 className="font-bold text-white text-lg mb-1">{active.title}</h2>
              <p className="text-sm text-slate-400">{active.channel} · {active.views} views · {active.published}</p>
            </div>
            <a href={active.url} target="_blank" rel="noreferrer"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600/20 border border-red-500/30 text-red-400 text-sm font-medium hover:bg-red-600/35 transition-colors flex-shrink-0">
              <ExternalLink size={14} /> YouTube
            </a>
          </div>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => <div key={i} className="h-52 rounded-2xl bg-white/5 animate-pulse" />)}
        </div>
      ) : videos.length === 0 && searched ? (
        <div className="text-center py-20 text-slate-500">No videos found. Check your YouTube API key in .env</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {videos.map(v => (
            <div key={v.id} onClick={() => setActive(v)}
              className="group cursor-pointer rounded-2xl border border-white/10 bg-white/4 hover:bg-white/7 hover:border-white/20 transition-all overflow-hidden">
              {/* Thumbnail */}
              <div className="relative aspect-video overflow-hidden bg-slate-900">
                <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100" />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-14 h-14 rounded-full bg-red-600/90 flex items-center justify-center shadow-lg">
                    <Play size={24} fill="white" className="text-white ml-1" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-white text-xs font-medium">{v.duration}</span>
                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-xs font-semibold bg-green-500/80 text-white">FREE</span>
              </div>
              {/* Info */}
              <div className="p-4">
                <h3 className="text-sm font-semibold text-white mb-1 leading-snug line-clamp-2">{v.title}</h3>
                <p className="text-xs text-violet-400 font-medium mb-2">{v.channel}</p>
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Eye size={11} /> {v.views}</span>
                  <span className="flex items-center gap-1"><Clock size={11} /> {v.duration}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
