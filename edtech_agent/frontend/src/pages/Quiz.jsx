// src/pages/Quiz.jsx
import { useState } from 'react'
import { Brain, Loader, CheckCircle, XCircle, RotateCcw, Trophy } from 'lucide-react'
import { quizAPI } from '../utils/api'

const TOPICS  = ['Python Basics','Machine Learning','TensorFlow','PyTorch','Deep Learning','NumPy','SQL','React','NLP','Computer Vision']
const LEVELS  = ['beginner','intermediate','advanced']
const COUNTS  = [3, 5, 10]

export default function Quiz() {
  const [topic,    setTopic]    = useState('Python Basics')
  const [level,    setLevel]    = useState('beginner')
  const [count,    setCount]    = useState(5)
  const [quiz,     setQuiz]     = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [answers,  setAnswers]  = useState({})    // { qId: selectedOption }
  const [submitted,setSubmitted]= useState(false)

  const generate = async () => {
    setLoading(true)
    setQuiz(null)
    setAnswers({})
    setSubmitted(false)
    try {
      const { data } = await quizAPI.generate(topic, level, count)
      setQuiz(data)
    } catch { alert('Failed to generate quiz. Check your OpenAI API key.') }
    setLoading(false)
  }

  const select = (qId, option) => {
    if (submitted) return
    setAnswers(prev => ({ ...prev, [qId]: option }))
  }

  const submit = () => {
    if (Object.keys(answers).length < quiz.questions.length) {
      alert('Please answer all questions before submitting.')
      return
    }
    setSubmitted(true)
  }

  const score = () => {
    if (!quiz) return 0
    return quiz.questions.filter(q => answers[q.id] === q.correct).length
  }

  const reset = () => {
    setQuiz(null)
    setAnswers({})
    setSubmitted(false)
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-4xl font-bold text-white mb-2">AI Quiz Generator</h1>
      <p className="text-slate-400 mb-8">GPT-4o generates custom MCQs to test your knowledge instantly</p>

      {/* Config */}
      {!quiz && (
        <div className="p-6 rounded-2xl border border-white/10 bg-white/4 mb-6">
          <div className="grid sm:grid-cols-3 gap-4 mb-5">
            <div>
              <label className="text-xs text-slate-500 font-medium block mb-2">TOPIC</label>
              <input list="quiz-topics" value={topic} onChange={e => setTopic(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/15 text-slate-200 text-sm outline-none focus:border-violet-500/50" />
              <datalist id="quiz-topics">
                {TOPICS.map(t => <option key={t} value={t} />)}
              </datalist>
            </div>
            <div>
              <label className="text-xs text-slate-500 font-medium block mb-2">LEVEL</label>
              <select value={level} onChange={e => setLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/15 text-slate-200 text-sm outline-none focus:border-violet-500/50 capitalize">
                {LEVELS.map(l => <option key={l} value={l}>{l.charAt(0).toUpperCase()+l.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-500 font-medium block mb-2">QUESTIONS</label>
              <select value={count} onChange={e => setCount(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl bg-white/8 border border-white/15 text-slate-200 text-sm outline-none focus:border-violet-500/50">
                {COUNTS.map(n => <option key={n} value={n}>{n} Questions</option>)}
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mb-5">
            {TOPICS.map(t => (
              <button key={t} onClick={() => setTopic(t)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all
                  ${topic===t ? 'border-violet-500/60 bg-violet-500/15 text-violet-400' : 'border-white/10 text-slate-500 hover:text-white hover:border-white/25'}`}>
                {t}
              </button>
            ))}
          </div>
          <button onClick={generate} disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-500 disabled:opacity-40 transition-colors">
            {loading ? <Loader size={18} className="animate-spin" /> : <Brain size={18} />}
            {loading ? 'Generating quiz...' : `Generate ${count} Questions`}
          </button>
        </div>
      )}

      {/* Score result */}
      {submitted && quiz && (
        <div className={`p-5 rounded-2xl border mb-6 animate-fadeIn flex items-center gap-4
          ${score()/quiz.questions.length >= 0.7 ? 'border-green-500/30 bg-green-500/10' : 'border-amber-500/30 bg-amber-500/10'}`}>
          <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
            <Trophy size={28} className={score()/quiz.questions.length >= 0.7 ? 'text-green-400' : 'text-amber-400'} />
          </div>
          <div className="flex-1">
            <div className="text-2xl font-bold text-white">{score()} / {quiz.questions.length} Correct</div>
            <div className="text-sm text-slate-400">{Math.round(score()/quiz.questions.length*100)}% score · {quiz.topic} · {level}</div>
          </div>
          <button onClick={reset}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-white/15 text-slate-300 text-sm hover:bg-white/8 transition-colors">
            <RotateCcw size={14} /> New Quiz
          </button>
        </div>
      )}

      {/* Questions */}
      {quiz && (
        <div className="space-y-5">
          {quiz.questions.map((q, qi) => {
            const userAns    = answers[q.id]
            const isCorrect  = submitted && userAns === q.correct
            const isWrong    = submitted && userAns && userAns !== q.correct
            return (
              <div key={q.id} className={`rounded-2xl border p-5 transition-all
                ${submitted
                  ? isCorrect ? 'border-green-500/30 bg-green-500/8'
                  : isWrong  ? 'border-red-500/30 bg-red-500/8'
                  : 'border-white/10 bg-white/4'
                  : 'border-white/10 bg-white/4'
                }`}>
                <div className="flex items-start gap-3 mb-4">
                  <span className="w-7 h-7 rounded-lg bg-violet-500/20 text-violet-400 text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{qi+1}</span>
                  <p className="text-white font-medium leading-snug">{q.question}</p>
                  {submitted && (isCorrect
                    ? <CheckCircle size={20} className="text-green-400 flex-shrink-0" />
                    : isWrong ? <XCircle size={20} className="text-red-400 flex-shrink-0" /> : null)}
                </div>

                <div className="space-y-2 ml-10">
                  {q.options.map(opt => {
                    const letter    = opt[0]
                    const isSelected= userAns === letter
                    const isAnswer  = submitted && letter === q.correct
                    return (
                      <button key={opt} onClick={() => select(q.id, letter)}
                        className={`w-full text-left px-4 py-3 rounded-xl text-sm border transition-all
                          ${isAnswer ? 'border-green-500/60 bg-green-500/15 text-green-300'
                          : isSelected && submitted ? 'border-red-500/60 bg-red-500/15 text-red-300'
                          : isSelected ? 'border-violet-500/60 bg-violet-500/15 text-violet-200'
                          : 'border-white/10 text-slate-300 hover:border-white/25 hover:bg-white/5'}`}>
                        {opt}
                      </button>
                    )
                  })}
                </div>

                {/* Explanation */}
                {submitted && (
                  <div className="mt-3 ml-10 p-3 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-xs text-slate-400"><span className="text-violet-400 font-medium">Explanation: </span>{q.explanation}</p>
                  </div>
                )}
              </div>
            )
          })}

          {/* Submit / Reset */}
          <div className="flex gap-3 pt-2">
            {!submitted ? (
              <button onClick={submit}
                className="flex-1 py-3 rounded-xl bg-violet-600 text-white font-medium hover:bg-violet-500 transition-colors">
                Submit Answers
              </button>
            ) : (
              <button onClick={reset}
                className="flex-1 py-3 rounded-xl border border-white/15 text-slate-300 font-medium hover:bg-white/5 transition-colors flex items-center justify-center gap-2">
                <RotateCcw size={16} /> Try Another Quiz
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
