// src/pages/Home.jsx
import { Link } from 'react-router-dom'
import { MessageSquare, BookOpen, Video, Map, Brain, ArrowRight, Zap } from 'lucide-react'

const features = [
  { icon: MessageSquare, color: 'violet', title: 'AI Agent Chat',    desc: 'Ask anything — courses, concepts, career advice. GPT-4o powered.',       to: '/chat' },
  { icon: BookOpen,      color: 'blue',   title: 'Free Courses',     desc: '15+ curated free courses from Coursera, Kaggle, HuggingFace & more.',    to: '/courses' },
  { icon: Video,         color: 'red',    title: 'Video Tutorials',  desc: 'Best YouTube tutorials fetched live via YouTube API for any topic.',       to: '/videos' },
  { icon: Map,           color: 'green',  title: 'Learning Roadmap', desc: 'AI-generated step-by-step roadmap personalized to your skill level.',     to: '/roadmap' },
  { icon: Brain,         color: 'amber',  title: 'AI Quiz',          desc: 'GPT-4o generates quiz questions on any topic to test your knowledge.',     to: '/quiz' },
]

const colorMap = {
  violet: 'from-violet-500 to-indigo-600 border-violet-500/30 bg-violet-500/10 text-violet-400',
  blue:   'from-blue-500   to-cyan-600   border-blue-500/30   bg-blue-500/10   text-blue-400',
  red:    'from-red-500    to-pink-600   border-red-500/30    bg-red-500/10    text-red-400',
  green:  'from-green-500  to-teal-600   border-green-500/30  bg-green-500/10  text-green-400',
  amber:  'from-amber-500  to-orange-500 border-amber-500/30  bg-amber-500/10  text-amber-400',
}

const topics = ['Python','Machine Learning','TensorFlow','PyTorch','React','SQL','NLP','Computer Vision','DevOps','Generative AI']

export default function Home() {
  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      {/* Hero */}
      <div className="text-center mb-20">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-violet-500/30 bg-violet-500/10 text-violet-400 text-sm font-medium mb-6">
          <Zap size={14} /> Free AI-Powered Learning Platform
        </div>
        <h1 className="text-5xl md:text-7xl font-extrabold mb-6 leading-tight">
          <span className="bg-gradient-to-r from-violet-400 via-indigo-400 to-blue-400 bg-clip-text text-transparent">
            Learn Anything
          </span>
          <br />
          <span className="text-white">with AI Guidance</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          Your personal AI tutor powered by GPT-4o. Get free course recommendations,
          YouTube tutorials, personalized roadmaps, and instant quizzes.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link to="/chat"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-violet-500 to-indigo-600 text-white font-semibold text-lg hover:opacity-90 transition-all shadow-lg shadow-violet-500/25">
            <MessageSquare size={20} /> Start Chatting <ArrowRight size={18} />
          </Link>
          <Link to="/courses"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl border border-white/15 text-slate-300 font-semibold text-lg hover:bg-white/5 transition-all">
            <BookOpen size={20} /> Browse Courses
          </Link>
        </div>
      </div>

      {/* Feature cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
        {features.map(({ icon: Icon, color, title, desc, to }) => {
          const cls = colorMap[color]
          return (
            <Link key={to} to={to}
              className="group p-6 rounded-2xl border border-white/10 bg-white/3 hover:bg-white/6 hover:border-white/20 transition-all">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${cls.split(' ')[0]} ${cls.split(' ')[1]} flex items-center justify-center mb-4 text-white`}>
                <Icon size={22} />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-violet-300 transition-colors">{title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              <div className="flex items-center gap-1 mt-4 text-sm font-medium text-violet-400">
                Explore <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          )
        })}
      </div>

      {/* Topic chips */}
      <div className="text-center">
        <p className="text-slate-500 text-sm mb-4 font-medium">POPULAR TOPICS</p>
        <div className="flex flex-wrap justify-center gap-3">
          {topics.map(t => (
            <Link key={t} to={`/chat`} state={{ query: `I want to learn ${t}` }}
              className="px-4 py-2 rounded-full border border-white/10 bg-white/5 text-slate-300 text-sm hover:border-violet-500/40 hover:text-violet-300 hover:bg-violet-500/10 transition-all">
              {t}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
