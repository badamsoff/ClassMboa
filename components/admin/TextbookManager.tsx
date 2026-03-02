'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import {
  Plus, Pencil, Trash2, X, Check, Library, BookOpen,
  Lock, Unlock, Upload, FileText, Image as ImageIcon, Loader2
} from 'lucide-react'

interface SeriesRow { id: string; name: string; classes: { name: string } | null }
interface SubjectRow { id: string; name: string; icon: string | null; series_id: string }
interface TextbookRow {
  id: string
  title: string
  author: string | null
  publisher: string | null
  description: string | null
  cover_url: string | null
  file_url: string | null
  class_level: string | null
  subject_name: string | null
  is_free: boolean
  download_count: number
  created_at: string
  series_id: string | null
  subject_id: string | null
  series: { name: string; classes: { name: string } | null } | null
  subjects: { name: string; icon: string | null } | null
}

const EMPTY_FORM = {
  title: '', author: '', publisher: '', description: '',
  cover_url: '', file_url: '', class_level: '', subject_name: '',
  is_free: true, series_id: '', subject_id: '',
}

export default function TextbookManager({
  textbooks, seriesList, subjects,
}: {
  textbooks: TextbookRow[]
  seriesList: SeriesRow[]
  subjects: SubjectRow[]
}) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<TextbookRow | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [form, setForm] = useState({ ...EMPTY_FORM })
  const [search, setSearch] = useState('')

  // Upload state
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingPdf, setUploadingPdf] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const coverRef = useRef<HTMLInputElement>(null)
  const pdfRef = useRef<HTMLInputElement>(null)

  const filtered = textbooks.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.author ?? '').toLowerCase().includes(search.toLowerCase())
  )

  function openCreate() {
    setEditing(null)
    setForm({ ...EMPTY_FORM })
    setCoverFile(null)
    setPdfFile(null)
    setCoverPreview(null)
    setShowForm(true)
  }

  function openEdit(t: TextbookRow) {
    setEditing(t)
    setForm({
      title: t.title, author: t.author ?? '', publisher: t.publisher ?? '',
      description: t.description ?? '', cover_url: t.cover_url ?? '',
      file_url: t.file_url ?? '', class_level: t.class_level ?? '',
      subject_name: t.subject_name ?? '', is_free: t.is_free,
      series_id: t.series_id ?? '', subject_id: t.subject_id ?? '',
    })
    setCoverFile(null)
    setPdfFile(null)
    setCoverPreview(t.cover_url)
    setShowForm(true)
  }

  function onCoverChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setCoverFile(file)
    setCoverPreview(URL.createObjectURL(file))
  }

  function onPdfChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPdfFile(file)
  }

  async function uploadFile(bucket: string, file: File, prefix: string): Promise<string> {
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `${prefix}-${Date.now()}.${ext}`
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true })
    if (error) throw new Error(error.message)
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)

    try {
      let coverUrl = form.cover_url
      let fileUrl = form.file_url

      // Upload couverture si nouveau fichier
      if (coverFile) {
        setUploadingCover(true)
        coverUrl = await uploadFile('textbook-covers', coverFile, 'cover')
        setUploadingCover(false)
      }

      // Upload PDF si nouveau fichier
      if (pdfFile) {
        setUploadingPdf(true)
        fileUrl = await uploadFile('textbook-files', pdfFile, 'textbook')
        setUploadingPdf(false)
      }

      const supabase = createClient()
      const payload = {
        title: form.title,
        author: form.author || null,
        publisher: form.publisher || null,
        description: form.description || null,
        cover_url: coverUrl || null,
        file_url: fileUrl || null,
        class_level: form.class_level || null,
        subject_name: form.subject_name || null,
        is_free: form.is_free,
        series_id: form.series_id || null,
        subject_id: form.subject_id || null,
      }

      if (editing) {
        const { error } = await supabase.from('textbooks').update(payload).eq('id', editing.id)
        if (error) throw new Error(error.message)
        toast.success('Manuel mis à jour')
      } else {
        const { error } = await supabase.from('textbooks').insert(payload)
        if (error) throw new Error(error.message)
        toast.success('Manuel créé')
      }

      setShowForm(false)
      router.refresh()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Erreur lors de la sauvegarde')
      setUploadingCover(false)
      setUploadingPdf(false)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: string) {
    const { error } = await createClient().from('textbooks').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Manuel supprimé'); setDeletingId(null); router.refresh() }
  }

  const filteredSubjects = subjects.filter(s => !form.series_id || s.series_id === form.series_id)

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900">Manuels scolaires</h2>
          <p className="text-sm text-gray-500 mt-0.5">{textbooks.length} manuel(s) enregistré(s)</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm py-2 px-4">
          <Plus size={15} /> Nouveau manuel
        </button>
      </div>

      {/* Search */}
      <div className="mb-4">
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input-field max-w-sm"
          placeholder="Rechercher par titre ou auteur..."
        />
      </div>

      {/* List */}
      <div className="card divide-y divide-gray-50">
        {filtered.length === 0 ? (
          <div className="p-16 text-center">
            <Library size={48} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-medium">Aucun manuel</p>
            <p className="text-gray-300 text-sm">Ajoutez votre premier manuel scolaire</p>
          </div>
        ) : filtered.map(t => (
          <div key={t.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
            {/* Cover */}
            <div className="w-12 h-16 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center border border-gray-100">
              {t.cover_url ? (
                <img src={t.cover_url} alt={t.title} className="w-full h-full object-cover" />
              ) : (
                <BookOpen size={22} className="text-orange-400" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-bold text-gray-900 text-sm">{t.title}</p>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${
                  t.is_free ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                }`}>
                  {t.is_free ? <Unlock size={10} /> : <Lock size={10} />}
                  {t.is_free ? 'Gratuit' : 'Premium'}
                </span>
                {t.file_url && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                    <FileText size={10} /> PDF
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                {[t.author, t.publisher].filter(Boolean).join(' · ')}
              </p>
              <p className="text-xs text-gray-400">
                {t.series?.classes?.name && `${t.series.classes.name} · `}
                {t.series && `Série ${t.series.name}`}
                {t.subjects && ` · ${t.subjects.icon ?? ''} ${t.subjects.name}`}
                {t.class_level && ` · ${t.class_level}`}
              </p>
            </div>

            <div className="text-xs text-gray-400 shrink-0 text-right">
              <p>{t.download_count} téléch.</p>
            </div>

            <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => openEdit(t)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600">
                <Pencil size={14} />
              </button>
              {deletingId === t.id ? (
                <>
                  <button onClick={() => handleDelete(t.id)} className="p-2 bg-red-50 rounded-lg text-red-600"><Check size={14} /></button>
                  <button onClick={() => setDeletingId(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><X size={14} /></button>
                </>
              ) : (
                <button onClick={() => setDeletingId(t.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600">
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-xl shadow-2xl max-h-[92vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-gray-900 text-lg">{editing ? 'Modifier le manuel' : 'Nouveau manuel'}</h3>
              <button onClick={() => setShowForm(false)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={18} /></button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Titre */}
              <div>
                <label className="label">Titre <span className="text-red-500">*</span></label>
                <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="input-field" required />
              </div>

              {/* Auteur / Éditeur */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Auteur</label>
                  <input value={form.author} onChange={e => setForm(p => ({ ...p, author: e.target.value }))} className="input-field" />
                </div>
                <div>
                  <label className="label">Éditeur</label>
                  <input value={form.publisher} onChange={e => setForm(p => ({ ...p, publisher: e.target.value }))} className="input-field" />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="label">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input-field" rows={2} />
              </div>

              {/* Série / Matière */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Série</label>
                  <select value={form.series_id} onChange={e => setForm(p => ({ ...p, series_id: e.target.value, subject_id: '' }))} className="input-field">
                    <option value="">-- Toutes --</option>
                    {seriesList.map(s => (
                      <option key={s.id} value={s.id}>{s.classes?.name} · Série {s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Matière</label>
                  <select value={form.subject_id} onChange={e => setForm(p => ({ ...p, subject_id: e.target.value }))} className="input-field">
                    <option value="">-- Aucune --</option>
                    {filteredSubjects.map(s => (
                      <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Niveau / Matière texte */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Niveau (texte libre)</label>
                  <input value={form.class_level} onChange={e => setForm(p => ({ ...p, class_level: e.target.value }))} className="input-field" placeholder="ex: Terminale C" />
                </div>
                <div>
                  <label className="label">Matière (texte libre)</label>
                  <input value={form.subject_name} onChange={e => setForm(p => ({ ...p, subject_name: e.target.value }))} className="input-field" placeholder="ex: Mathématiques" />
                </div>
              </div>

              {/* Upload couverture */}
              <div>
                <label className="label">Image de couverture</label>
                <div className="flex items-start gap-3">
                  {/* Preview */}
                  <div
                    onClick={() => coverRef.current?.click()}
                    className="w-20 h-28 rounded-xl overflow-hidden shrink-0 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-dashed border-orange-200 flex flex-col items-center justify-center cursor-pointer hover:border-orange-400 transition-colors"
                  >
                    {coverPreview ? (
                      <img src={coverPreview} alt="cover" className="w-full h-full object-cover" />
                    ) : (
                      <>
                        <ImageIcon size={20} className="text-orange-300 mb-1" />
                        <span className="text-xs text-orange-300">Image</span>
                      </>
                    )}
                  </div>
                  <div className="flex-1">
                    <input ref={coverRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onCoverChange} />
                    <button type="button" onClick={() => coverRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 border-2 border-dashed border-gray-200 rounded-xl py-3 text-sm text-gray-500 hover:border-blue-300 hover:text-blue-500 transition-colors">
                      {uploadingCover ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />}
                      {coverFile ? coverFile.name : 'Choisir une image'}
                    </button>
                    <p className="text-xs text-gray-400 mt-1.5">JPG, PNG, WebP · max 5 Mo</p>
                    {/* ou URL manuelle */}
                    <input
                      value={coverFile ? '' : form.cover_url}
                      onChange={e => { setCoverFile(null); setCoverPreview(e.target.value); setForm(p => ({ ...p, cover_url: e.target.value })) }}
                      className="input-field mt-2 text-xs"
                      placeholder="ou coller une URL..."
                      disabled={!!coverFile}
                    />
                  </div>
                </div>
              </div>

              {/* Upload PDF */}
              <div>
                <label className="label">Fichier PDF</label>
                <input ref={pdfRef} type="file" accept="application/pdf" className="hidden" onChange={onPdfChange} />
                <div
                  onClick={() => pdfRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-4 cursor-pointer transition-colors ${
                    pdfFile ? 'border-blue-300 bg-blue-50' : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {uploadingPdf ? (
                      <Loader2 size={24} className="text-blue-500 animate-spin shrink-0" />
                    ) : (
                      <FileText size={24} className={pdfFile ? 'text-blue-500 shrink-0' : 'text-gray-300 shrink-0'} />
                    )}
                    <div className="flex-1 min-w-0">
                      {pdfFile ? (
                        <>
                          <p className="text-sm font-semibold text-blue-700 truncate">{pdfFile.name}</p>
                          <p className="text-xs text-blue-400">{(pdfFile.size / 1024 / 1024).toFixed(1)} Mo</p>
                        </>
                      ) : (
                        <>
                          <p className="text-sm font-medium text-gray-500">Glisser un PDF ou cliquer pour choisir</p>
                          <p className="text-xs text-gray-400">PDF · max 50 Mo</p>
                        </>
                      )}
                    </div>
                    <Upload size={16} className="text-gray-400 shrink-0" />
                  </div>
                </div>
                {/* ou URL manuelle */}
                {!pdfFile && (
                  <input
                    value={form.file_url}
                    onChange={e => setForm(p => ({ ...p, file_url: e.target.value }))}
                    className="input-field mt-2 text-xs"
                    placeholder="ou coller une URL PDF..."
                  />
                )}
                {pdfFile && (
                  <button type="button" onClick={() => setPdfFile(null)} className="mt-1.5 text-xs text-red-400 hover:text-red-600">
                    Retirer le fichier
                  </button>
                )}
              </div>

              {/* Toggle gratuit/premium */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                <button type="button" onClick={() => setForm(p => ({ ...p, is_free: !p.is_free }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${form.is_free ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${form.is_free ? 'translate-x-5' : 'translate-x-0.5'}`} />
                </button>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{form.is_free ? 'Gratuit' : 'Premium'}</p>
                  <p className="text-xs text-gray-400">{form.is_free ? 'Accessible à tous' : 'Abonnement requis'}</p>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary flex-1">Annuler</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  {submitting
                    ? (uploadingCover ? 'Upload couverture...' : uploadingPdf ? 'Upload PDF...' : 'Sauvegarde...')
                    : editing ? 'Modifier' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
