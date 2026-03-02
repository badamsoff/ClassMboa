'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import {
  Plus, Pencil, Trash2, X, Check, BookOpen, GraduationCap,
  ChevronDown, ChevronRight, Layers, Tag, FolderOpen
} from 'lucide-react'
import { subjectColor } from '@/lib/utils'

const ICONS = ['📚', '🔢', '⚗️', '🌍', '🗣️', '✍️', '💻', '🎨', '🔬', '📐', '🌿', '🏛️', '🧮', '📖', '🌐', '🎭']
const COLORS = ['blue', 'green', 'purple', 'orange', 'red', 'yellow', 'teal', 'pink']

/* ── Types ── */
interface ClassRow { id: string; name: string; level: number; description: string | null }
interface SeriesRow { id: string; class_id: string; name: string; description: string | null; classes: { name: string } | null }
interface SubjectRow {
  id: string; series_id: string; name: string; description: string | null
  icon: string | null; color: string; order_index: number
  series: { name: string; class_id: string; classes: { name: string } | null } | null
}

type Tab = 'classes' | 'series' | 'subjects'

export default function ClassManager({
  classes, seriesList, subjects,
}: {
  classes: ClassRow[]
  seriesList: SeriesRow[]
  subjects: SubjectRow[]
}) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('classes')
  const [expanded, setExpanded] = useState<string | null>(null)

  /* ── Modals ── */
  const [classModal, setClassModal] = useState(false)
  const [seriesModal, setSeriesModal] = useState(false)
  const [subjectModal, setSubjectModal] = useState(false)
  const [editingClass, setEditingClass] = useState<ClassRow | null>(null)
  const [editingSeries, setEditingSeries] = useState<SeriesRow | null>(null)
  const [editingSubject, setEditingSubject] = useState<SubjectRow | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  /* ── Forms ── */
  const [classForm, setClassForm] = useState({ name: '', level: 0, description: '' })
  const [seriesForm, setSeriesForm] = useState({ name: '', class_id: '', description: '' })
  const [subjectForm, setSubjectForm] = useState({
    name: '', description: '', icon: '📚', color: 'blue', series_id: '', order_index: 0
  })

  /* ─────────────── CLASSES ─────────────── */
  function openCreateClass() {
    setEditingClass(null)
    setClassForm({ name: '', level: classes.length, description: '' })
    setClassModal(true)
  }
  function openEditClass(c: ClassRow) {
    setEditingClass(c)
    setClassForm({ name: c.name, level: c.level, description: c.description ?? '' })
    setClassModal(true)
  }
  async function submitClass(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()
    if (editingClass) {
      const { error } = await supabase.from('classes').update({
        name: classForm.name, level: classForm.level, description: classForm.description
      }).eq('id', editingClass.id)
      if (error) { toast.error(error.message); return }
      toast.success('Classe modifiée')
    } else {
      const { error } = await supabase.from('classes').insert({
        name: classForm.name, level: classForm.level, description: classForm.description
      })
      if (error) { toast.error(error.message); return }
      toast.success('Classe créée')
    }
    setClassModal(false)
    router.refresh()
  }
  async function deleteClass(id: string) {
    const { error } = await createClient().from('classes').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Classe supprimée'); setDeletingId(null); router.refresh() }
  }

  /* ─────────────── SERIES ─────────────── */
  function openCreateSeries(classId?: string) {
    setEditingSeries(null)
    setSeriesForm({ name: '', class_id: classId ?? '', description: '' })
    setSeriesModal(true)
  }
  function openEditSeries(s: SeriesRow) {
    setEditingSeries(s)
    setSeriesForm({ name: s.name, class_id: s.class_id, description: s.description ?? '' })
    setSeriesModal(true)
  }
  async function submitSeries(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()
    if (editingSeries) {
      const { error } = await supabase.from('series').update({
        name: seriesForm.name, class_id: seriesForm.class_id, description: seriesForm.description
      }).eq('id', editingSeries.id)
      if (error) { toast.error(error.message); return }
      toast.success('Série modifiée')
    } else {
      const { error } = await supabase.from('series').insert({
        name: seriesForm.name, class_id: seriesForm.class_id, description: seriesForm.description
      })
      if (error) { toast.error(error.message); return }
      toast.success('Série créée')
    }
    setSeriesModal(false)
    router.refresh()
  }
  async function deleteSeries(id: string) {
    const { error } = await createClient().from('series').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Série supprimée'); setDeletingId(null); router.refresh() }
  }

  /* ─────────────── SUBJECTS ─────────────── */
  function openCreateSubject(seriesId?: string) {
    setEditingSubject(null)
    setSubjectForm({ name: '', description: '', icon: '📚', color: 'blue', series_id: seriesId ?? '', order_index: subjects.length })
    setSubjectModal(true)
  }
  function openEditSubject(s: SubjectRow) {
    setEditingSubject(s)
    setSubjectForm({ name: s.name, description: s.description ?? '', icon: s.icon ?? '📚', color: s.color, series_id: s.series_id, order_index: s.order_index })
    setSubjectModal(true)
  }
  async function submitSubject(e: React.FormEvent) {
    e.preventDefault()
    const supabase = createClient()
    const payload = {
      name: subjectForm.name, description: subjectForm.description, icon: subjectForm.icon,
      color: subjectForm.color, series_id: subjectForm.series_id, order_index: subjectForm.order_index
    }
    if (editingSubject) {
      const { error } = await supabase.from('subjects').update(payload).eq('id', editingSubject.id)
      if (error) { toast.error(error.message); return }
      toast.success('Matière modifiée')
    } else {
      const { error } = await supabase.from('subjects').insert(payload)
      if (error) { toast.error(error.message); return }
      toast.success('Matière créée !')
    }
    setSubjectModal(false)
    router.refresh()
  }
  async function deleteSubject(id: string) {
    const { error } = await createClient().from('subjects').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Matière supprimée'); setDeletingId(null); router.refresh() }
  }

  /* ─────────────── View helpers ─────────────── */
  const seriesByClass = (classId: string) => seriesList.filter(s => s.class_id === classId)
  const subjectsBySeries = (seriesId: string) => subjects.filter(s => s.series_id === seriesId)

  /* ─────────────── RENDER ─────────────── */
  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">Structure des Classes</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Gérez les classes, séries et matières de ClassMboa
          </p>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex gap-2 mb-6 p-1 rounded-2xl w-fit"
        style={{ background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.06)' }}>
        {([
          { key: 'classes', label: 'Classes', icon: GraduationCap, count: classes.length },
          { key: 'series', label: 'Séries', icon: Layers, count: seriesList.length },
          { key: 'subjects', label: 'Matières', icon: BookOpen, count: subjects.length },
        ] as { key: Tab; label: string; icon: typeof BookOpen; count: number }[]).map(({ key, label, icon: Icon, count }) => (
          <button key={key} onClick={() => setTab(key)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
            style={tab === key ? {
              background: 'white', color: '#f97316',
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            } : { color: '#6b7280' }}>
            <Icon size={15} />
            {label}
            <span className="px-1.5 py-0.5 rounded-full text-xs font-bold"
              style={{ background: tab === key ? 'rgba(249,115,22,0.1)' : 'rgba(0,0,0,0.06)', color: tab === key ? '#f97316' : '#9ca3af' }}>
              {count}
            </span>
          </button>
        ))}
      </div>

      {/* ──────────── TAB: CLASSES ──────────── */}
      {tab === 'classes' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">{classes.length} classe(s) configurée(s)</p>
            <button onClick={openCreateClass} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
              <Plus size={15} /> Nouvelle classe
            </button>
          </div>

          {/* Tree view: Class → Séries → Matières */}
          <div className="space-y-3">
            {classes.map(cls => {
              const clsSeries = seriesByClass(cls.id)
              const totalSubjects = clsSeries.reduce((n, s) => n + subjectsBySeries(s.id).length, 0)
              const isExpanded = expanded === cls.id

              return (
                <div key={cls.id} className="card overflow-hidden">
                  {/* Class header */}
                  <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                    onClick={() => setExpanded(isExpanded ? null : cls.id)}>
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-white text-sm"
                      style={{ background: 'linear-gradient(135deg, #f97316, #dc2626)' }}>
                      {cls.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-gray-900 dark:text-white">{cls.name}</p>
                      <p className="text-xs text-gray-500">
                        {clsSeries.length} série(s) · {totalSubjects} matière(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={e => { e.stopPropagation(); openEditClass(cls) }}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg text-gray-400 hover:text-blue-600 transition-colors">
                        <Pencil size={14} />
                      </button>
                      {deletingId === cls.id ? (
                        <>
                          <button onClick={e => { e.stopPropagation(); deleteClass(cls.id) }}
                            className="p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-600"><Check size={14} /></button>
                          <button onClick={e => { e.stopPropagation(); setDeletingId(null) }}
                            className="p-2 hover:bg-gray-100 rounded-lg text-gray-500"><X size={14} /></button>
                        </>
                      ) : (
                        <button onClick={e => { e.stopPropagation(); setDeletingId(cls.id) }}
                          className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 size={14} />
                        </button>
                      )}
                      <div className="ml-1 text-gray-400">
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </div>
                    </div>
                  </div>

                  {/* Expanded: Séries & Matières */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 dark:border-white/5 bg-gray-50/50 dark:bg-white/2">
                      <div className="p-3 space-y-2">
                        {clsSeries.length === 0 ? (
                          <p className="text-xs text-gray-400 text-center py-2">Aucune série — ajoutez-en une</p>
                        ) : clsSeries.map(series => {
                          const subs = subjectsBySeries(series.id)
                          return (
                            <div key={series.id} className="rounded-xl overflow-hidden border border-gray-200 dark:border-white/08 bg-white dark:bg-white/3">
                              {/* Series row */}
                              <div className="flex items-center gap-2 px-4 py-2.5 bg-orange-50/50 dark:bg-orange-500/5 border-b border-orange-100/50 dark:border-orange-500/10">
                                <Layers size={14} className="text-orange-500 shrink-0" />
                                <span className="flex-1 text-sm font-bold text-gray-800 dark:text-white">
                                  Série {series.name}
                                  {series.description && <span className="font-normal text-gray-400 ml-1">— {series.description}</span>}
                                </span>
                                <span className="text-xs text-gray-400">{subs.length} matière(s)</span>
                                <button onClick={() => openCreateSubject(series.id)}
                                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold text-orange-600 hover:bg-orange-100 transition-colors">
                                  <Plus size={12} /> Matière
                                </button>
                                <button onClick={() => openEditSeries(series)}
                                  className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600 transition-colors">
                                  <Pencil size={12} />
                                </button>
                                {deletingId === series.id ? (
                                  <>
                                    <button onClick={() => deleteSeries(series.id)}
                                      className="p-1.5 bg-red-50 rounded-lg text-red-600"><Check size={12} /></button>
                                    <button onClick={() => setDeletingId(null)}
                                      className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={12} /></button>
                                  </>
                                ) : (
                                  <button onClick={() => setDeletingId(series.id)}
                                    className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition-colors">
                                    <Trash2 size={12} />
                                  </button>
                                )}
                              </div>

                              {/* Subjects */}
                              {subs.length > 0 && (
                                <div className="divide-y divide-gray-50 dark:divide-white/3">
                                  {subs.map(subj => {
                                    const c = subjectColor(subj.color)
                                    return (
                                      <div key={subj.id} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/3 transition-colors group">
                                        <div className={`w-8 h-8 ${c.bg} rounded-lg flex items-center justify-center text-base shrink-0`}>
                                          {subj.icon}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                          <p className="text-sm font-semibold text-gray-800 dark:text-white">{subj.name}</p>
                                          {subj.description && <p className="text-xs text-gray-400 truncate">{subj.description}</p>}
                                        </div>
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button onClick={() => openEditSubject(subj)}
                                            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600">
                                            <Pencil size={12} />
                                          </button>
                                          {deletingId === subj.id ? (
                                            <>
                                              <button onClick={() => deleteSubject(subj.id)}
                                                className="p-1.5 bg-red-50 rounded-lg text-red-600"><Check size={12} /></button>
                                              <button onClick={() => setDeletingId(null)}
                                                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={12} /></button>
                                            </>
                                          ) : (
                                            <button onClick={() => setDeletingId(subj.id)}
                                              className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600">
                                              <Trash2 size={12} />
                                            </button>
                                          )}
                                        </div>
                                      </div>
                                    )
                                  })}
                                </div>
                              )}
                            </div>
                          )
                        })}

                        <button onClick={() => openCreateSeries(cls.id)}
                          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold text-orange-600 border-2 border-dashed border-orange-200 hover:border-orange-400 hover:bg-orange-50 transition-all">
                          <Plus size={14} /> Ajouter une série
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}

            {classes.length === 0 && (
              <div className="card p-12 text-center">
                <GraduationCap size={48} className="text-gray-200 mx-auto mb-3" />
                <p className="text-gray-400 font-medium">Aucune classe configurée</p>
                <p className="text-gray-300 text-sm">Créez votre première classe</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ──────────── TAB: SERIES ──────────── */}
      {tab === 'series' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">{seriesList.length} série(s) au total</p>
            <button onClick={() => openCreateSeries()} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
              <Plus size={15} /> Nouvelle série
            </button>
          </div>
          <div className="card divide-y divide-gray-50 dark:divide-white/5">
            {seriesList.map(s => (
              <div key={s.id} className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-white/3 transition-colors">
                <div className="w-9 h-9 rounded-xl bg-orange-100 dark:bg-orange-500/15 flex items-center justify-center shrink-0">
                  <Layers size={16} className="text-orange-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">Série {s.name}</p>
                  <p className="text-xs text-gray-500">{s.classes?.name} {s.description ? `· ${s.description}` : ''}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => openEditSeries(s)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600"><Pencil size={14} /></button>
                  {deletingId === s.id ? (
                    <>
                      <button onClick={() => deleteSeries(s.id)} className="p-2 bg-red-50 rounded-lg text-red-600"><Check size={14} /></button>
                      <button onClick={() => setDeletingId(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><X size={14} /></button>
                    </>
                  ) : (
                    <button onClick={() => setDeletingId(s.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                  )}
                </div>
              </div>
            ))}
            {seriesList.length === 0 && (
              <div className="p-10 text-center text-gray-400 text-sm">Aucune série</div>
            )}
          </div>
        </div>
      )}

      {/* ──────────── TAB: SUBJECTS ──────────── */}
      {tab === 'subjects' && (
        <div>
          <div className="flex justify-between items-center mb-4">
            <p className="text-sm text-gray-500">{subjects.length} matière(s) au total</p>
            <button onClick={() => openCreateSubject()} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
              <Plus size={15} /> Nouvelle matière
            </button>
          </div>
          <div className="card divide-y divide-gray-50 dark:divide-white/5">
            {subjects.map(s => {
              const c = subjectColor(s.color)
              return (
                <div key={s.id} className="flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-white/3 transition-colors">
                  <div className={`w-10 h-10 ${c.bg} rounded-xl flex items-center justify-center text-xl shrink-0`}>{s.icon}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{s.name}</p>
                    <p className="text-xs text-gray-500">
                      {s.series?.classes?.name} · Série {s.series?.name}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => openEditSubject(s)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600"><Pencil size={14} /></button>
                    {deletingId === s.id ? (
                      <>
                        <button onClick={() => deleteSubject(s.id)} className="p-2 bg-red-50 rounded-lg text-red-600"><Check size={14} /></button>
                        <button onClick={() => setDeletingId(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><X size={14} /></button>
                      </>
                    ) : (
                      <button onClick={() => setDeletingId(s.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                    )}
                  </div>
                </div>
              )
            })}
            {subjects.length === 0 && (
              <div className="p-10 text-center text-gray-400 text-sm">Aucune matière</div>
            )}
          </div>
        </div>
      )}

      {/* ──────────── MODAL: CLASS ──────────── */}
      {classModal && (
        <Modal title={editingClass ? 'Modifier la classe' : 'Nouvelle classe'} onClose={() => setClassModal(false)}>
          <form onSubmit={submitClass} className="space-y-4">
            <Field label="Nom de la classe">
              <input value={classForm.name} onChange={e => setClassForm(p => ({ ...p, name: e.target.value }))}
                className="input-field" placeholder="ex: Terminale" required />
            </Field>
            <Field label="Niveau (ordre d'affichage)">
              <input type="number" value={classForm.level} onChange={e => setClassForm(p => ({ ...p, level: parseInt(e.target.value) }))}
                className="input-field" />
            </Field>
            <Field label="Description">
              <input value={classForm.description} onChange={e => setClassForm(p => ({ ...p, description: e.target.value }))}
                className="input-field" placeholder="Optionnel" />
            </Field>
            <ModalActions onCancel={() => setClassModal(false)} editing={!!editingClass} />
          </form>
        </Modal>
      )}

      {/* ──────────── MODAL: SERIES ──────────── */}
      {seriesModal && (
        <Modal title={editingSeries ? 'Modifier la série' : 'Nouvelle série'} onClose={() => setSeriesModal(false)}>
          <form onSubmit={submitSeries} className="space-y-4">
            <Field label="Classe">
              <select value={seriesForm.class_id} onChange={e => setSeriesForm(p => ({ ...p, class_id: e.target.value }))}
                className="input-field" required>
                <option value="">-- Sélectionner --</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Nom de la série">
              <input value={seriesForm.name} onChange={e => setSeriesForm(p => ({ ...p, name: e.target.value }))}
                className="input-field" placeholder="ex: C, D, A, TI..." required />
            </Field>
            <Field label="Description">
              <input value={seriesForm.description} onChange={e => setSeriesForm(p => ({ ...p, description: e.target.value }))}
                className="input-field" placeholder="Optionnel" />
            </Field>
            <ModalActions onCancel={() => setSeriesModal(false)} editing={!!editingSeries} />
          </form>
        </Modal>
      )}

      {/* ──────────── MODAL: SUBJECT ──────────── */}
      {subjectModal && (
        <Modal title={editingSubject ? 'Modifier la matière' : 'Nouvelle matière'} onClose={() => setSubjectModal(false)}>
          <form onSubmit={submitSubject} className="space-y-4">
            <Field label="Série cible">
              <select value={subjectForm.series_id} onChange={e => setSubjectForm(p => ({ ...p, series_id: e.target.value }))}
                className="input-field" required>
                <option value="">-- Sélectionner --</option>
                {seriesList.map(s => (
                  <option key={s.id} value={s.id}>{s.classes?.name} · Série {s.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Nom de la matière">
              <input value={subjectForm.name} onChange={e => setSubjectForm(p => ({ ...p, name: e.target.value }))}
                className="input-field" placeholder="ex: Mathématiques" required />
            </Field>
            <Field label="Description">
              <input value={subjectForm.description} onChange={e => setSubjectForm(p => ({ ...p, description: e.target.value }))}
                className="input-field" placeholder="Optionnel" />
            </Field>
            <Field label="Icône">
              <div className="flex flex-wrap gap-2">
                {ICONS.map(icon => (
                  <button key={icon} type="button" onClick={() => setSubjectForm(p => ({ ...p, icon }))}
                    className={`w-9 h-9 rounded-lg text-lg flex items-center justify-center transition-all ${subjectForm.icon === icon ? 'bg-orange-100 ring-2 ring-orange-500' : 'bg-gray-100 hover:bg-gray-200'}`}>
                    {icon}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Couleur">
              <div className="flex flex-wrap gap-2">
                {COLORS.map(color => {
                  const c = subjectColor(color)
                  return (
                    <button key={color} type="button" onClick={() => setSubjectForm(p => ({ ...p, color }))}
                      className={`w-8 h-8 rounded-lg ${c.bg} border-2 flex items-center justify-center ${subjectForm.color === color ? 'border-gray-600' : 'border-transparent'}`}>
                      {subjectForm.color === color && <Check size={14} className={c.text} />}
                    </button>
                  )
                })}
              </div>
            </Field>
            <Field label="Ordre d'affichage">
              <input type="number" value={subjectForm.order_index}
                onChange={e => setSubjectForm(p => ({ ...p, order_index: parseInt(e.target.value) }))}
                className="input-field" />
            </Field>
            <ModalActions onCancel={() => setSubjectModal(false)} editing={!!editingSubject} />
          </form>
        </Modal>
      )}
    </div>
  )
}

/* ── Shared mini-components ── */
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 rounded-3xl p-6 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto"
        style={{ border: '1px solid rgba(0,0,0,0.08)' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="font-black text-gray-900 dark:text-white text-lg">{title}</h3>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 transition-colors"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  )
}

function ModalActions({ onCancel, editing }: { onCancel: () => void; editing: boolean }) {
  return (
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onCancel} className="btn-secondary flex-1">Annuler</button>
      <button type="submit" className="btn-primary flex-1">{editing ? 'Modifier' : 'Créer'}</button>
    </div>
  )
}
