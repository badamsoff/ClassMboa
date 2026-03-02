'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Plus, Trash2, X, Check, Loader2 } from 'lucide-react'
import type { QuizQuestion } from '@/types'

export default function QuestionEditor({ quizId }: { quizId: string }) {
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    question_text: '', option_a: '', option_b: '', option_c: '', option_d: '',
    correct_option: 'A' as 'A' | 'B' | 'C' | 'D', explanation: ''
  })

  useEffect(() => {
    const supabase = createClient()
    supabase.from('quiz_questions').select('*').eq('quiz_id', quizId).order('order_index').then(({ data }) => {
      if (data) setQuestions(data)
      setLoading(false)
    })
  }, [quizId])

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    const supabase = createClient()
    const { data, error } = await supabase.from('quiz_questions').insert({
      quiz_id: quizId,
      question_text: form.question_text,
      option_a: form.option_a,
      option_b: form.option_b,
      option_c: form.option_c,
      option_d: form.option_d,
      correct_option: form.correct_option,
      explanation: form.explanation || null,
      order_index: questions.length,
    }).select().single()

    if (error) toast.error(error.message)
    else {
      setQuestions(prev => [...prev, data])
      setForm({ question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A', explanation: '' })
      setShowAdd(false)
      toast.success('Question ajoutée')
    }
    setSaving(false)
  }

  async function deleteQuestion(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('quiz_questions').delete().eq('id', id)
    if (error) toast.error(error.message)
    else {
      setQuestions(prev => prev.filter(q => q.id !== id))
      toast.success('Question supprimée')
    }
  }

  if (loading) return <div className="p-4 text-center"><Loader2 className="animate-spin mx-auto text-gray-400" size={20} /></div>

  return (
    <div className="border-t border-gray-100 bg-gray-50 p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-gray-700">{questions.length} question{questions.length > 1 ? 's' : ''}</p>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 text-sm text-blue-600 font-medium hover:underline">
          <Plus size={14} />{showAdd ? 'Annuler' : 'Ajouter une question'}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={addQuestion} className="bg-white rounded-2xl p-4 mb-3 border border-gray-200 space-y-3">
          <div>
            <label className="label text-xs">Question</label>
            <textarea value={form.question_text} onChange={e => setForm(p => ({ ...p, question_text: e.target.value }))}
              className="input-field resize-none h-20 text-sm" required />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['A', 'B', 'C', 'D'] as const).map(opt => (
              <div key={opt}>
                <label className="label text-xs flex items-center gap-1">
                  <span className={`w-5 h-5 rounded flex items-center justify-center text-xs font-bold ${form.correct_option === opt ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-600'}`}>{opt}</span>
                  Option {opt}
                </label>
                <input value={form[`option_${opt.toLowerCase()}` as keyof typeof form] as string}
                  onChange={e => setForm(p => ({ ...p, [`option_${opt.toLowerCase()}`]: e.target.value }))}
                  className="input-field text-sm" required />
              </div>
            ))}
          </div>
          <div>
            <label className="label text-xs">Bonne réponse</label>
            <div className="flex gap-2">
              {(['A', 'B', 'C', 'D'] as const).map(opt => (
                <button key={opt} type="button" onClick={() => setForm(p => ({ ...p, correct_option: opt }))}
                  className={`w-10 h-10 rounded-xl font-bold text-sm transition-all ${form.correct_option === opt ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                  {opt}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label text-xs">Explication (optionnel)</label>
            <input value={form.explanation} onChange={e => setForm(p => ({ ...p, explanation: e.target.value }))} className="input-field text-sm" />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary flex-1 text-sm py-2">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 text-sm py-2 flex items-center justify-center gap-1">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              Ajouter
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2">
        {questions.map((q, i) => (
          <div key={q.id} className="bg-white rounded-xl p-3 border border-gray-100 flex items-start gap-2">
            <span className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center text-xs font-bold text-blue-600 shrink-0 mt-0.5">{i + 1}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-800 font-medium">{q.question_text}</p>
              <p className="text-xs text-green-600 mt-0.5">Réponse: {q.correct_option} · {q[`option_${q.correct_option.toLowerCase()}` as keyof QuizQuestion]}</p>
            </div>
            <button onClick={() => deleteQuestion(q.id)} className="p-1 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500 shrink-0">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
