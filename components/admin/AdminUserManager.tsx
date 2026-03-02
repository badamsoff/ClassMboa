'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { formatXP, getXPLevel } from '@/lib/utils'
import {
  Users, Shield, GraduationCap, Pencil, Trash2,
  X, Check, Crown, Ban, Search, Loader2, Star
} from 'lucide-react'

interface UserRow {
  id: string
  full_name: string
  email: string
  role: string
  class_level: string | null
  series: string | null
  avatar_url: string | null
  xp_points: number
  streak_days: number
  is_premium: boolean
  is_active: boolean
  created_at: string
}

const CLASS_LEVELS = ['Troisième', 'Seconde', 'Première', 'Terminale']
const SERIES_OPTIONS = ['Tronc Commun', 'A', 'C', 'D', 'TI', 'A4 Esp']

export default function AdminUserManager({ users }: { users: UserRow[] }) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState<'all' | 'admin' | 'student'>('all')
  const [editing, setEditing] = useState<UserRow | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    full_name: '', email: '', role: 'student',
    class_level: '', series: '', is_premium: false, is_active: true,
  })

  const filtered = users.filter(u => {
    const matchSearch =
      u.full_name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    const matchRole = roleFilter === 'all' || u.role === roleFilter
    return matchSearch && matchRole
  })

  function openEdit(u: UserRow) {
    setEditing(u)
    setForm({
      full_name: u.full_name,
      email: u.email,
      role: u.role,
      class_level: u.class_level ?? '',
      series: u.series ?? '',
      is_premium: u.is_premium,
      is_active: u.is_active,
    })
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!editing) return
    setSubmitting(true)
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name,
      role: form.role,
      class_level: form.class_level || null,
      series: form.series || null,
      is_premium: form.is_premium,
      is_active: form.is_active,
    }).eq('id', editing.id)
    setSubmitting(false)
    if (error) { toast.error(error.message); return }
    toast.success('Utilisateur mis à jour')
    setEditing(null)
    router.refresh()
  }

  async function toggleRole(u: UserRow) {
    const supabase = createClient()
    const newRole = u.role === 'admin' ? 'student' : 'admin'
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('id', u.id)
    if (error) toast.error(error.message)
    else { toast.success(`Rôle → ${newRole}`); router.refresh() }
  }

  async function togglePremium(u: UserRow) {
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ is_premium: !u.is_premium }).eq('id', u.id)
    if (error) toast.error(error.message)
    else { toast.success(u.is_premium ? 'Premium retiré' : 'Premium activé'); router.refresh() }
  }

  async function toggleActive(u: UserRow) {
    const supabase = createClient()
    const { error } = await supabase.from('profiles').update({ is_active: !u.is_active }).eq('id', u.id)
    if (error) toast.error(error.message)
    else { toast.success(u.is_active ? 'Compte désactivé' : 'Compte réactivé'); router.refresh() }
  }

  async function handleDelete(id: string) {
    const { error } = await createClient().from('profiles').delete().eq('id', id)
    if (error) toast.error(error.message)
    else { toast.success('Utilisateur supprimé'); setDeletingId(null); router.refresh() }
  }

  const adminCount = users.filter(u => u.role === 'admin').length
  const premiumCount = users.filter(u => u.is_premium).length
  const activeCount = users.filter(u => u.is_active).length

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900">Utilisateurs</h2>
          <p className="text-sm text-gray-500 mt-0.5">{users.length} inscrits · {adminCount} admins · {premiumCount} premium · {activeCount} actifs</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input-field pl-9"
            placeholder="Rechercher par nom ou email..."
          />
        </div>
        <div className="flex gap-1.5">
          {(['all', 'student', 'admin'] as const).map(r => (
            <button key={r} onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                roleFilter === r
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}>
              {r === 'all' ? 'Tous' : r === 'admin' ? 'Admins' : 'Élèves'}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="card divide-y divide-gray-50">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Users size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400">Aucun utilisateur trouvé</p>
          </div>
        ) : filtered.map((u) => {
          const { level } = getXPLevel(u.xp_points)
          const initials = u.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
          return (
            <div key={u.id} className={`flex items-center gap-3 p-4 transition-colors group ${!u.is_active ? 'opacity-50 bg-gray-50' : 'hover:bg-gray-50'}`}>
              {/* Avatar */}
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                u.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
              }`}>
                {u.avatar_url
                  ? <img src={u.avatar_url} alt="" className="w-full h-full object-cover rounded-xl" />
                  : initials
                }
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <p className="font-semibold text-gray-900 text-sm">{u.full_name}</p>
                  {u.is_premium && <Crown size={12} className="text-yellow-500" />}
                  {!u.is_active && <Ban size={12} className="text-red-400" />}
                </div>
                <p className="text-xs text-gray-500 truncate">{u.email}</p>
                <p className="text-xs text-gray-400">
                  {[u.class_level, u.series && `Série ${u.series}`].filter(Boolean).join(' · ')}
                  {' · '}Niv. {level} · {formatXP(u.xp_points)} XP · 🔥 {u.streak_days}j
                </p>
              </div>

              {/* Badges */}
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'}`}>
                  {u.role === 'admin' ? 'Admin' : 'Élève'}
                </span>
                {u.is_premium && (
                  <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-700">Premium</span>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                {/* Edit */}
                <button onClick={() => openEdit(u)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600" title="Modifier">
                  <Pencil size={14} />
                </button>
                {/* Toggle role */}
                <button onClick={() => toggleRole(u)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-orange-600" title={u.role === 'admin' ? 'Rétrograder' : 'Promouvoir admin'}>
                  {u.role === 'admin' ? <GraduationCap size={14} /> : <Shield size={14} />}
                </button>
                {/* Toggle premium */}
                <button onClick={() => togglePremium(u)} className="p-2 hover:bg-yellow-50 rounded-lg text-gray-400 hover:text-yellow-600" title={u.is_premium ? 'Retirer premium' : 'Activer premium'}>
                  <Star size={14} />
                </button>
                {/* Toggle active / ban */}
                <button onClick={() => toggleActive(u)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600" title={u.is_active ? 'Désactiver compte' : 'Réactiver compte'}>
                  <Ban size={14} />
                </button>
                {/* Delete */}
                {deletingId === u.id ? (
                  <>
                    <button onClick={() => handleDelete(u.id)} className="p-2 bg-red-50 rounded-lg text-red-600" title="Confirmer suppression"><Check size={14} /></button>
                    <button onClick={() => setDeletingId(null)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-400"><X size={14} /></button>
                  </>
                ) : (
                  <button onClick={() => setDeletingId(u.id)} className="p-2 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600" title="Supprimer">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Modal édition */}
      {editing && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-gray-900 text-lg">Modifier l'utilisateur</h3>
              <button onClick={() => setEditing(null)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={18} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="label">Nom complet</label>
                <input value={form.full_name} onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))} className="input-field" required />
              </div>
              <div>
                <label className="label">Email</label>
                <input value={form.email} className="input-field bg-gray-50 text-gray-400 cursor-not-allowed" disabled />
                <p className="text-xs text-gray-400 mt-1">L'email ne peut pas être modifié ici</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="label">Classe</label>
                  <select value={form.class_level} onChange={e => setForm(p => ({ ...p, class_level: e.target.value }))} className="input-field">
                    <option value="">-- Aucune --</option>
                    {CLASS_LEVELS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Série</label>
                  <select value={form.series} onChange={e => setForm(p => ({ ...p, series: e.target.value }))} className="input-field">
                    <option value="">-- Aucune --</option>
                    {SERIES_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Rôle</label>
                <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))} className="input-field">
                  <option value="student">Élève</option>
                  <option value="admin">Administrateur</option>
                </select>
              </div>
              <div className="flex gap-4 pt-1">
                {/* Toggle Premium */}
                <div className="flex items-center gap-2 flex-1 p-3 rounded-xl bg-yellow-50 border border-yellow-100">
                  <button type="button" onClick={() => setForm(p => ({ ...p, is_premium: !p.is_premium }))}
                    className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ${form.is_premium ? 'bg-yellow-500' : 'bg-gray-300'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_premium ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                  <div>
                    <p className="text-xs font-semibold text-yellow-800">Premium</p>
                    <p className="text-xs text-yellow-600">{form.is_premium ? 'Actif' : 'Inactif'}</p>
                  </div>
                </div>
                {/* Toggle Actif */}
                <div className="flex items-center gap-2 flex-1 p-3 rounded-xl bg-gray-50 border border-gray-100">
                  <button type="button" onClick={() => setForm(p => ({ ...p, is_active: !p.is_active }))}
                    className={`relative w-10 h-5 rounded-full transition-colors shrink-0 ${form.is_active ? 'bg-green-500' : 'bg-red-300'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.is_active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                  <div>
                    <p className="text-xs font-semibold text-gray-700">Compte</p>
                    <p className="text-xs text-gray-500">{form.is_active ? 'Actif' : 'Banni'}</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="btn-secondary flex-1">Annuler</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  {submitting && <Loader2 size={15} className="animate-spin" />}
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
