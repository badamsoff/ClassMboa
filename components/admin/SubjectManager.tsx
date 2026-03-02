'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, BookOpen, X, Check } from 'lucide-react'
import { subjectColor } from '@/lib/utils'

const ICONS = ['📚', '🔢', '⚗️', '🌍', '🗣️', '✍️', '💻', '🎨', '🔬', '📐', '🌿', '🏛️']
const COLORS = ['blue', 'green', 'purple', 'orange', 'red', 'yellow', 'teal', 'pink']

interface SubjectRow {
  id: string
  name: string
  description: string | null
  icon: string | null
  color: string
  order_index: number
  series_id: string
  series: { name: string; classes: { name: string } | null } | null
}

interface SeriesRow {
  id: string
  name: string
  classes: { name: string } | null
}

export default function SubjectManager({
  subjects,
  seriesList,
}: {
  subjects: SubjectRow[]
  seriesList: SeriesRow[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<SubjectRow | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '', description: '', icon: '📚', color: 'blue', series_id: '', order_index: 0
  })

  function openCreate() {
    setEditing(null)
    setForm({ name: '', description: '', icon: '📚', color: 'blue', series_id: '', order_index: subjects.length })
    setShowForm(true)
  }

  function openEdit(s: SubjectRow) {
    setEditing(s)
    setForm({ name: s.name, description: s.description ?? '', icon: s.icon ?? '📚', color: s.color, series_id: s.series_id, order_index: s.order_index })
    setShowForm(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()
    if (editing) {
      const { error } = await supabase.from('subjects').update({
        name: form.name, description: form.description, icon: form.icon,
        color: form.color, series_id: form.series_id, order_index: form.order_index,
      }).eq('id', editing.id)
      if (error) toast.error(error.message)
      else { toast.success('Matière mise à jour'); setShowForm(false); router.refresh() }
    } else {
      const { error } = await supabase.from('subjects').insert({
        name: form.name, description: form.description, icon: form.icon,
        color: form.color, series_id: form.series_id, order_index: form.order_index,
      })
      if (error) toast.error(error.message)
      else { toast.success('Matière créée'); setShowForm(false); router.refresh() }
    }
  }

  async function handleDelete(id: string) {
    const supabase = createClient()
    const { error } = await supabase.from('subjects').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Matière supprimée'); setDeleting(null); router.refresh() }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-900">Gestion des matières ({subjects.length})</h2>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus size={16} /> Ajouter
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">{editing ? 'Modifier la matière' : 'Nouvelle matière'}</h3>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="label">Série</label>
                <select value={form.series_id} onChange={e => setForm(p => ({ ...p, series_id: e.target.value }))} className="input-field" required>
                  <option value="">-- Sélectionner une série --</option>
                  {seriesList.map(s => (
                    <option key={s.id} value={s.id}>{s.classes?.name} · Série {s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Nom</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input-field" required />
              </div>
              <div>
                <label className="label">Description</label>
                <input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input-field" />
              </div>
              <div>
                <label className="label">Icône</label>
                <div className="flex flex-wrap gap-2">
                  {ICONS.map(icon => (
                    <button key={icon} type="button" onClick={() => setForm(p => ({ ...p, icon }))}
                      className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${form.icon === icon ? 'bg-blue-100 ring-2 ring-blue-500' : 'bg-gray-100 hover:bg-gray-200'}`}>
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Couleur</label>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map(color => {
                    const c = subjectColor(color)
                    return (
                      <button key={color} type="button" onClick={() => setForm(p => ({ ...p, color }))}
                        className={`w-8 h-8 rounded-lg ${c.bg} border-2 flex items-center justify-center ${form.color === color ? 'border-gray-600' : 'border-transparent'}`}>
                        {form.color === color && <Check size={14} className={c.text} />}
                      </button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label className="label">Ordre</label>
                <input type="number" value={form.order_index} onChange={e => setForm(p => ({ ...p, order_index: parseInt(e.target.value) }))} className="input-field" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Annuler</button>
                <button type="submit" className="btn-primary flex-1">{editing ? 'Modifier' : 'Créer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Subjects list */}
      <div className="card divide-y divide-gray-50">
        {subjects.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpen size={48} className="text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Aucune matière. Créez la première!</p>
          </div>
        ) : (
          subjects.map(s => {
            const colors = subjectColor(s.color)
            return (
              <div key={s.id} className="flex items-center gap-3 p-4 hover:bg-gray-50">
                <div className={`w-10 h-10 ${colors.bg} rounded-xl flex items-center justify-center text-xl shrink-0`}>{s.icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{s.name}</p>
                  <p className="text-xs text-gray-500">{s.series?.classes?.name} · Série {s.series?.name}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => openEdit(s)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-blue-600">
                    <Pencil size={15} />
                  </button>
                  {deleting === s.id ? (
                    <div className="flex gap-1">
                      <button onClick={() => handleDelete(s.id)} className="p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"><Check size={15} /></button>
                      <button onClick={() => setDeleting(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"><X size={15} /></button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleting(s.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-500 hover:text-red-600"><Trash2 size={15} /></button>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
