'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, X, Check, FileText, Lock, Unlock, Clock } from 'lucide-react'

interface ChapterRow {
  id: string
  title: string
  subjects: { name: string; icon: string | null; series: { name: string; classes: { name: string } | null } | null } | null
}
interface LessonRow {
  id: string
  title: string
  content: string | null
  order_index: number
  duration_minutes: number | null
  is_premium: boolean
  created_at: string
  chapter_id: string
  chapters: { title: string; subjects: { name: string; icon: string | null } | null } | null
}

const EMPTY_FORM = { title: '', content: '', order_index: 0, duration_minutes: 10, is_premium: false, chapter_id: '' }

export default function LessonManager({
  lessons, chapters,
}: {
  lessons: LessonRow[]
  chapters: ChapterRow[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<LessonRow | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [filterChapter, setFilterChapter] = useState('')

  const filtered = lessons.filter(l => !filterChapter || l.chapter_id === filterChapter)

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM, chapter_id: filterChapter, order_index: filtered.length })
    setShowForm(true)
  }

  function openEdit(l: LessonRow) {
    setEditing(l)
    setForm({
      title: l.title, content: l.content ?? '',
      order_index: l.order_index, duration_minutes: l.duration_minutes ?? 10,
      is_premium: l.is_premium, chapter_id: l.chapter_id,
    })
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()
    const payload = {
      title: form.title, content: form.content || null,
      order_index: form.order_index, duration_minutes: form.duration_minutes,
      is_premium: form.is_premium, chapter_id: form.chapter_id,
    }
    if (editing) {
      const { error } = await supabase.from('lessons').update(payload).eq('id', editing.id)
      if (error) { toast.error(error.message); return }
      toast.success('Leçon modifiée')
    } else {
      const { error } = await supabase.from('lessons').insert(payload)
      if (error) { toast.error(error.message); return }
      toast.success('Leçon créée')
    }
    setShowForm(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    const { error } = await createClient().from('lessons').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Leçon supprimée'); setDeletingId(null); router.refresh() }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900">Leçons</h2>
          <p className="text-sm text-gray-500 mt-0.5">{lessons.length} leçon(s) au total</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus size={15} /> Nouvelle leçon
        </button>
      </div>

      {/* Filter by chapter */}
      <div className="mb-4">
        <select value={filterChapter} onChange={e => setFilterChapter(e.target.value)} className="input-field max-w-sm">
          <option value="">Tous les chapitres ({lessons.length})</option>
          {chapters.map(c => (
            <option key={c.id} value={c.id}>
              {c.subjects?.icon} {c.subjects?.name} — {c.title}
            </option>
          ))}
        </select>
      </div>

      {/* List */}
      <div className="card divide-y divide-gray-50">
        {filtered.length === 0 ? (
          <div className="p-16 text-center">
            <FileText size={48} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Aucune leçon</p>
          </div>
        ) : filtered.map(l => (
          <div key={l.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center shrink-0 font-black text-purple-600 text-sm border border-purple-100">
              {l.order_index + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-gray-900 text-sm">{l.title}</p>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                  l.is_premium ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                }`}>
                  {l.is_premium ? <Lock size={10} /> : <Unlock size={10} />}
                  {l.is_premium ? 'Premium' : 'Gratuit'}
                </span>
                {l.duration_minutes && (
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                    <Clock size={10} /> {l.duration_minutes} min
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {l.chapters?.subjects?.icon} {l.chapters?.subjects?.name} · {l.chapters?.title}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => openEdit(l)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600"><Pencil size={14} /></button>
              {deletingId === l.id ? (
                <>
                  <button onClick={() => handleDelete(l.id)} className="p-2 bg-red-50 rounded-lg text-red-600"><Check size={14} /></button>
                  <button onClick={() => setDeletingId(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><X size={14} /></button>
                </>
              ) : (
                <button onClick={() => setDeletingId(l.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-gray-900 text-lg">{editing ? 'Modifier la leçon' : 'Nouvelle leçon'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Chapitre <span className="text-red-500">*</span></label>
                <select value={form.chapter_id} onChange={e => setForm(p => ({ ...p, chapter_id: e.target.value }))} className="input-field" required>
                  <option value="">-- Sélectionner --</option>
                  {chapters.map(c => (
                    <option key={c.id} value={c.id}>{c.subjects?.icon} {c.subjects?.name} — {c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Titre <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="input-field" required />
              </div>
              <div>
                <label className="label">Contenu</label>
                <textarea
                  value={form.content}
                  onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                  className="input-field font-mono text-xs"
                  rows={8}
                  placeholder="Contenu de la leçon (Markdown supporté)..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Ordre d'affichage</label>
                  <input type="number" value={form.order_index} onChange={e => setForm(p => ({ ...p, order_index: parseInt(e.target.value) || 0 }))} className="input-field" min={0} />
                </div>
                <div>
                  <label className="label">Durée (minutes)</label>
                  <input type="number" value={form.duration_minutes} onChange={e => setForm(p => ({ ...p, duration_minutes: parseInt(e.target.value) || 0 }))} className="input-field" min={1} />
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <button type="button" onClick={() => setForm(p => ({ ...p, is_premium: !p.is_premium }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${form.is_premium ? 'bg-orange-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.is_premium ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{form.is_premium ? 'Premium' : 'Gratuit'}</p>
                  <p className="text-xs text-gray-400">{form.is_premium ? 'Abonnement requis' : 'Accessible à tous'}</p>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Annuler</button>
                <button type="submit" className="btn-primary flex-1">{editing ? 'Modifier' : 'Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
