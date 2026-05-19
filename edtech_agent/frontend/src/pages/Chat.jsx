// src/pages/Chat.jsx
import { useState, useRef, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { Send, Bot, User, Sparkles, BookOpen, Video, Map, Brain } from 'lucide-react'
import { chatAPI } from '../utils/api'

const SUGGESTIONS = [
  { icon: BookOpen, label: 'I want to learn Python from scratch' },
  { icon: Video,    label: 'Show me TensorFlow tutorials' },
  { icon: Map,      label: 'Give me a Machine Learning roadmap' },
  { icon: Brain,    label: 'Quiz me on PyTorch basics' },
  { icon: Sparkles, label: 'Compare TensorFlow vs PyTorch' },
  { icon: BookOpen, label: 'Best free NLP courses' },
]

export default function Chat() {
  const location  = useLocation()
  const [messages, setMessages] = useState([])
  const [input,    setInput]    = useState('')
  const [loading,  setLoading]  = useState(false)
  const bottomRef = useRef(null)

  // Pre-fill from Home topic click
  useEffect(() => {
    if (location.state?.query) {
      setInput(location.state.query)
    }
  }, [location.state])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const buildHistory = () =>
    messages.map(m => ({ role: m.role, content: m.text }))

  const send = async (text) => {
    const msg = text.trim()
    if (!msg) return

    const userMsg = { role: 'user', text: msg, id: Date.now() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const { data } = await chatAPI.send(msg, buildHistory())
      const botMsg = { role: 'assistant', text: data.reply, id: Date.now() + 1 }
      setMessages(prev => [...prev, botMsg])
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: '⚠️ Could not connect to the AI agent. Make sure the backend is running on port 8000.',
        id: Date.now() + 1
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-64px)]">
      {/* Empty state */}
      {messages.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center px-4 pb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center mb-6 shadow-lg shadow-violet-500/30">
            <Bot size={32} />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">EduAgent</h2>
          <p className="text-slate-400 mb-10 text-center max-w-md">
            Your AI learning companion. Ask me about courses, tutorials, roadmaps, or any tech topic.
          </p>
          <div className="grid sm:grid-cols-2 gap-3 max-w-2xl w-full">
            {SUGGESTIONS.map(({ icon: Icon, label }) => (
              <button key={label} onClick={() => send(label)}
                className="flex items-center gap-3 p-4 rounded-xl border border-white/10 bg-white/4 hover:bg-white/8 hover:border-violet-500/30 text-sm text-slate-300 hover:text-white text-left transition-all group">
                <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center text-violet-400 group-hover:bg-violet-500/25 transition-all flex-shrink-0">
                  <Icon size={16} />
                </div>
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      {messages.length > 0 && (
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-6 max-w-4xl w-full mx-auto">
          {messages.map(msg => (
            <div key={msg.id}
              className={`flex gap-4 animate-fadeIn ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0
                ${msg.role === 'user'
                  ? 'bg-violet-600'
                  : 'bg-gradient-to-br from-violet-500 to-indigo-600'}`}>
                {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
              </div>
              {/* Bubble */}
              <div className={`max-w-[78%] rounded-2xl px-5 py-4 text-sm leading-relaxed
                ${msg.role === 'user'
                  ? 'bg-violet-600 text-white rounded-tr-sm'
                  : 'bg-white/6 border border-white/10 text-slate-200 rounded-tl-sm prose-chat'}`}>
                {msg.role === 'assistant'
                  ? <ReactMarkdown>{msg.text}</ReactMarkdown>
                  : <p>{msg.text}</p>
                }
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <div className="flex gap-4 animate-fadeIn">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                <Bot size={18} />
              </div>
              <div className="bg-white/6 border border-white/10 rounded-2xl rounded-tl-sm px-5 py-4 flex items-center gap-2">
                {[0, 0.2, 0.4].map((d, i) => (
                  <span key={i} style={{ animationDelay: `${d}s` }}
                    className="w-2 h-2 rounded-full bg-violet-400 animate-pulse-dot inline-block" />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>
      )}

      {/* Input bar */}
      <div className="border-t border-white/10 bg-[#0a0a12]/90 backdrop-blur px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-end gap-3">
          <div className="flex-1 bg-white/6 border border-white/15 rounded-2xl px-4 py-3 focus-within:border-violet-500/50 transition-colors">
            <textarea
              rows={1}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }}
              placeholder="Ask about courses, tutorials, roadmaps, or any tech topic..."
              className="w-full bg-transparent text-slate-200 placeholder-slate-500 text-sm resize-none outline-none"
              style={{ maxHeight: 120 }}
            />
          </div>
          <button onClick={() => send(input)} disabled={loading || !input.trim()}
            className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white hover:opacity-90 disabled:opacity-40 transition-all flex-shrink-0">
            <Send size={18} />
          </button>
        </div>
        <p className="text-center text-xs text-slate-600 mt-2">Powered by GPT-4o · Free resources only</p>
      </div>
    </div>
  )
}
