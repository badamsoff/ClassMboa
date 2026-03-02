'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, X, Check, BookMarked, Lock, Unlock } from 'lucide-react'

interface SubjectRow { id: string; name: string; icon: string | null; series: { name: string; classes: { name: string } | null } | null }
interface ChapterRow {
  id: string
  title: string
  description: string | null
  summary: string | null
  synthesis_sheet: string | null
  order_index: number
  is_premium: boolean
  created_at: string
  subject_id: string
  subjects: { name: string; icon: string | null; series: { name: string; classes: { name: string } | null } | null } | null
}

const EMPTY_FORM = { title: '', description: '', summary: '', synthesis_sheet: '', order_index: 0, is_premium: false, subject_id: '' }

export default function ChapterManager({
  chapters, subjects,
}: {
  chapters: ChapterRow[]
  subjects: SubjectRow[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<ChapterRow | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [filterSubject, setFilterSubject] = useState('')

  const filtered = chapters.filter(c => !filterSubject || c.subject_id === filterSubject)

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM, subject_id: filterSubject, order_index: filtered.length })
    setShowForm(true)
  }

  function openEdit(c: ChapterRow) {
    setEditing(c)
    setForm({
      title: c.title, description: c.description ?? '', summary: c.summary ?? '',
      synthesis_sheet: c.synthesis_sheet ?? '', order_index: c.order_index,
      is_premium: c.is_premium, subject_id: c.subject_id,
    })
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()
    const payload = {
      title: form.title, description: form.description || null,
      summary: form.summary || null, synthesis_sheet: form.synthesis_sheet || null,
      order_index: form.order_index, is_premium: form.is_premium,
      subject_id: form.subject_id,
    }
    if (editing) {
      const { error } = await supabase.from('chapters').update(payload).eq('id', editing.id)
      if (error) { toast.error(error.message); return }
      toast.success('Chapitre modifié')
    } else {
      const { error } = await supabase.from('chapters').insert(payload)
      if (error) { toast.error(error.message); return }
      toast.success('Chapitre créé')
    }
    setShowForm(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    const { error } = await createClient().from('chapters').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Chapitre supprimé'); setDeletingId(null); router.refresh() }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900">Chapitres</h2>
          <p className="text-sm text-gray-500 mt-0.5">{chapters.length} chapitre(s) au total</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus size={15} /> Nouveau chapitre
        </button>
      </div>

      {/* Filter */}
      <div className="mb-4">
        <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} className="input-field max-w-xs">
          <option value="">Toutes les matières ({chapters.length})</option>
          {subjects.map(s => (
            <option key={s.id} value={s.id}>
              {s.icon} {s.name} — {s.series?.classes?.name} Série {s.series?.name}
            </option>
          ))}
        </select>
      </div>

      {/* List */}
      <div className="card divide-y divide-gray-50">
        {filtered.length === 0 ? (
          <div className="p-16 text-center">
            <BookMarked size={48} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Aucun chapitre</p>
          </div>
        ) : filtered.map(c => (
          <div key={c.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center shrink-0 font-black text-blue-600 text-sm border border-blue-100">
              {c.order_index + 1}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-gray-900 text-sm">{c.title}</p>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                  c.is_premium ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'
                }`}>
                  {c.is_premium ? <Lock size={10} /> : <Unlock size={10} />}
                  {c.is_premium ? 'Premium' : 'Gratuit'}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-0.5">
                {c.subjects?.icon} {c.subjects?.name}
                {c.subjects?.series?.classes?.name && ` · ${c.subjects.series.classes.name} Série ${c.subjects.series.name}`}
              </p>
              {c.description && <p className="text-xs text-gray-400 truncate">{c.description}</p>}
            </div>
            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => openEdit(c)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600"><Pencil size={14} /></button>
              {deletingId === c.id ? (
                <>
                  <button onClick={() => handleDelete(c.id)} className="p-2 bg-red-50 rounded-lg text-red-600"><Check size={14} /></button>
                  <button onClick={() => setDeletingId(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><X size={14} /></button>
                </>
              ) : (
                <button onClick={() => setDeletingId(c.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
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
              <h3 className="font-black text-gray-900 text-lg">{editing ? 'Modifier le chapitre' : 'Nouveau chapitre'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Matière <span className="text-red-500">*</span></label>
                <select value={form.subject_id} onChange={e => setForm(p => ({ ...p, subject_id: e.target.value }))} className="input-field" required>
                  <option value="">-- Sélectionner --</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.icon} {s.name} — {s.series?.classes?.name} Série {s.series?.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Titre <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="input-field" required />
              </div>
              <div>
                <label className="label">Description</label>
                <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">Résumé</label>
                <textarea value={form.summary} onChange={e => setForm(p => ({ ...p, summary: e.target.value }))} className="input-field" rows={3} placeholder="Résumé du chapitre..." />
              </div>
              <div>
                <label className="label">Fiche de synthèse</label>
                <textarea value={form.synthesis_sheet} onChange={e => setForm(p => ({ ...p, synthesis_sheet: e.target.value }))} className="input-field" rows={3} placeholder="Contenu de la fiche de synthèse..." />
              </div>
              <div>
                <label className="label">Ordre d'affichage</label>
                <input type="number" value={form.order_index} onChange={e => setForm(p => ({ ...p, order_index: parseInt(e.target.value) || 0 }))} className="input-field" min={0} />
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
