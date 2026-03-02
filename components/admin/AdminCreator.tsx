'use client'

import { useState } from 'react'
import { Shield, UserPlus, Eye, EyeOff, Loader2, Check, X } from 'lucide-react'
import toast from 'react-hot-toast'

export default function AdminCreator() {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', password: '' })
  const [done, setDone] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/admin/create-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) {
      toast.error(data.error ?? 'Erreur lors de la création')
      return
    }
    toast.success(`Admin "${form.full_name}" créé avec succès !`)
    setDone(true)
    setForm({ full_name: '', email: '', password: '' })
    setTimeout(() => { setDone(false); setOpen(false) }, 2000)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold text-white transition-all duration-200 hover:scale-105"
        style={{
          background: 'linear-gradient(135deg, #f97316, #dc2626)',
          boxShadow: '0 4px 16px rgba(249,115,22,0.3)',
        }}
      >
        <UserPlus size={15} />
        Créer un admin
      </button>

      {open && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}>
          <div
            className="w-full max-w-md rounded-3xl p-6 shadow-2xl"
            style={{
              background: '#0f1724',
              border: '1px solid rgba(255,255,255,0.08)',
              boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
            }}
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(220,38,38,0.15))', border: '1px solid rgba(249,115,22,0.3)' }}>
                  <Shield size={18} className="text-orange-400" />
                </div>
                <div>
                  <h3 className="font-black text-white">Nouveau compte Admin</h3>
                  <p className="text-xs" style={{ color: 'rgba(241,245,249,0.4)' }}>Accès complet au panneau d&apos;administration</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/5 transition-colors">
                <X size={18} />
              </button>
            </div>

            {done ? (
              <div className="flex flex-col items-center justify-center py-8 gap-3">
                <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Check size={32} className="text-green-400" />
                </div>
                <p className="text-white font-bold">Compte créé avec succès !</p>
                <p className="text-xs text-white/40">L&apos;admin peut se connecter sur /admin/login</p>
              </div>
            ) : (
              <form onSubmit={handleCreate} className="space-y-4">
                {/* Nom */}
                <div>
                  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest"
                    style={{ color: 'rgba(241,245,249,0.4)' }}>Nom complet</label>
                  <input
                    value={form.full_name}
                    onChange={e => setForm(p => ({ ...p, full_name: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl text-sm font-medium focus:outline-none transition-all"
                    placeholder="Jean Mbarga"
                    required
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1.5px solid rgba(255,255,255,0.08)',
                      color: '#f1f5f9',
                    }}
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest"
                    style={{ color: 'rgba(241,245,249,0.4)' }}>Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl text-sm font-medium focus:outline-none transition-all"
                    placeholder="admin@classmboa.cm"
                    required
                    style={{
                      background: 'rgba(255,255,255,0.04)',
                      border: '1.5px solid rgba(255,255,255,0.08)',
                      color: '#f1f5f9',
                    }}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold mb-1.5 uppercase tracking-widest"
                    style={{ color: 'rgba(241,245,249,0.4)' }}>Mot de passe</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={form.password}
                      onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                      className="w-full pl-4 pr-12 py-3 rounded-xl text-sm font-medium focus:outline-none transition-all"
                      placeholder="Min. 8 caractères"
                      minLength={8}
                      required
                      style={{
                        background: 'rgba(255,255,255,0.04)',
                        border: '1.5px solid rgba(255,255,255,0.08)',
                        color: '#f1f5f9',
                      }}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Warning */}
                <div className="flex items-start gap-2.5 p-3 rounded-xl text-xs"
                  style={{ background: 'rgba(249,115,22,0.06)', border: '1px solid rgba(249,115,22,0.12)', color: 'rgba(251,191,36,0.7)' }}>
                  <Shield size={13} className="text-orange-400 shrink-0 mt-0.5" />
                  Ce compte aura un accès complet à l&apos;administration. Partagez les identifiants de façon sécurisée.
                </div>

                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setOpen(false)}
                    className="flex-1 py-3 rounded-xl text-sm font-bold transition-all"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(241,245,249,0.5)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    Annuler
                  </button>
                  <button type="submit" disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-black text-white transition-all disabled:opacity-60"
                    style={{
                      background: 'linear-gradient(135deg, #f97316, #dc2626)',
                      boxShadow: '0 4px 16px rgba(249,115,22,0.3)',
                    }}>
                    {loading ? <><Loader2 size={15} className="animate-spin" /> Création...</> : <><UserPlus size={15} /> Créer l&apos;admin</>}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  )
}
