'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, X, Check, ClipboardList, ChevronDown, ChevronRight } from 'lucide-react'
import QuestionEditor from './QuestionEditor'

interface QuizRow {
  id: string
  title: string
  description: string | null
  chapter_id: string
  time_limit_minutes: number | null
  xp_reward: number
  passing_score: number
  chapters: { title: string; subjects: { name: string } | null } | null
}

interface ChapterRow {
  id: string
  title: string
  subjects: {
    name: string
    series: { name: string; classes: { name: string } | null } | null
  } | null
}

export default function QuizManager({ quizzes, chapters }: { quizzes: QuizRow[]; chapters: ChapterRow[] }) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<QuizRow | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [expandedQuiz, setExpandedQuiz] = useState<string | null>(null)
  const [form, setForm] = useState({
    title: '', description: '', chapter_id: '',
    time_limit_minutes: '', xp_reward: '50', passing_score: '60'
  })

  function openCreate() {
    setEditing(null)
    setForm({ title: '', description: '', chapter_id: '', time_limit_minutes: '', xp_reward: '50', passing_score: '60' })
    setShowForm(true)
  }

  function openEdit(q: QuizRow) {
    setEditing(q)
    setForm({
      title: q.title, description: q.description ?? '', chapter_id: q.chapter_id,
      time_limit_minutes: q.time_limit_minutes?.toString() ?? '',
      xp_reward: q.xp_reward.toString(), passing_score: q.passing_score.toString()
    })
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()
    const payload = {
      title: form.title,
      description: form.description || null,
      chapter_id: form.chapter_id,
      time_limit_minutes: form.time_limit_minutes ? parseInt(form.time_limit_minutes) : null,
      xp_reward: parseInt(form.xp_reward),
      passing_score: parseInt(form.passing_score),
    }
    if (editing) {
      const { error } = await supabase.from('quizzes').update(payload).eq('id', editing.id)
      if (error) toast.error(error.message)
      else { toast.success('Quiz mis à jour'); setShowForm(false); router.refresh() }
    } else {
      const { error } = await supabase.from('quizzes').insert(payload)
      if (error) toast.error(error.message)
      else { toast.success('Quiz créé'); setShowForm(false); router.refresh() }
    }
  }

  async function handleDelete(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('quizzes').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Quiz supprimé'); setDeleting(null); router.refresh() }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Gestion des quiz ({quizzes.length})</h2>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus size={16} /> Nouveau quiz
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">{editing ? 'Modifier le quiz' : 'Nouveau quiz'}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="label">Chapitre</label>
                <select value={form.chapter_id} onChange={e => setForm(p => ({ ...p, chapter_id: e.target.value }))} className="input-field" required>
                  <option value="">-- Sélectionner un chapitre --</option>
                  {chapters.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.subjects?.series?.classes?.name} · {c.subjects?.name} · {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Titre du quiz</label>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="input-field" required />
              </div>
              <div>
                <label className="label">Description</label>
                <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input-field" />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="label text-xs">XP</label>
                  <input type="number" value={form.xp_reward} onChange={e => setForm(p => ({ ...p, xp_reward: e.target.value }))} className="input-field" min="0" required />
                </div>
                <div>
                  <label className="label text-xs">Score min (%)</label>
                  <input type="number" value={form.passing_score} onChange={e => setForm(p => ({ ...p, passing_score: e.target.value }))} className="input-field" min="0" max="100" required />
                </div>
                <div>
                  <label className="label text-xs">Temps (min)</label>
                  <input type="number" value={form.time_limit_minutes} onChange={e => setForm(p => ({ ...p, time_limit_minutes: e.target.value }))} className="input-field" min="0" placeholder="∞" />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Annuler</button>
                <button type="submit" className="btn-primary flex-1">{editing ? 'Modifier' : 'Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quizzes list */}
      <div className="space-y-3">
        {quizzes.length === 0 ? (
          <div className="card p-12 text-center">
            <ClipboardList size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucun quiz. Créez le premier!</p>
          </div>
        ) : (
          quizzes.map(q => (
            <div key={q.id} className="card overflow-hidden">
              <div className="flex items-center gap-3 p-4">
                <button onClick={() => setExpandedQuiz(expandedQuiz === q.id ? null : q.id)}
                  className="p-1 text-gray-400 hover:text-gray-600">
                  {expandedQuiz === q.id ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{q.title}</p>
                  <p className="text-xs text-gray-500">{q.chapters?.subjects?.name} · {q.chapters?.title}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 shrink-0">
                  <span className="badge bg-blue-100 text-blue-700">+{q.xp_reward} XP</span>
                  <span>{q.passing_score}% min</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => openEdit(q)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-blue-600"><Pencil size={15} /></button>
                  {deleting === q.id ? (
                    <div className="flex gap-1">
                      <button onClick={() => handleDelete(q.id)} className="p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"><Check size={15} /></button>
                      <button onClick={() => setDeleting(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"><X size={15} /></button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleting(q.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600"><Trash2 size={15} /></button>
                  )}
                </div>
              </div>

              {/* Questions editor */}
              {expandedQuiz === q.id && <QuestionEditor quizId={q.id} />}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
