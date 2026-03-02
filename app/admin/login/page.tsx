'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Shield, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, AlertTriangle } from 'lucide-react'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [focused, setFocused] = useState<string | null>(null)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      toast.error('Identifiants incorrects')
      setLoading(false)
      return
    }

    // Vérifier dans la table admins
    const { data: adminRow } = await supabase
      .from('admins')
      .select('id')
      .eq('id', data.user.id)
      .single()

    if (!adminRow) {
      await supabase.auth.signOut()
      toast.error('Accès refusé — compte admin requis')
      setLoading(false)
      return
    }

    toast.success('Bienvenue, Administrateur !')
    router.push('/admin')
    router.refresh()
  }

  function fieldStyle(name: string) {
    const active = focused === name
    return {
      background: active ? 'rgba(251,146,60,0.06)' : 'rgba(255,255,255,0.03)',
      border: `1.5px solid ${active ? 'rgba(251,146,60,0.5)' : 'rgba(255,255,255,0.08)'}`,
      color: '#f1f5f9',
      boxShadow: active ? '0 0 0 3px rgba(251,146,60,0.1)' : 'none',
      transition: 'all 0.2s ease',
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{
        background: 'radial-gradient(ellipse 120% 80% at 50% -10%, rgba(251,146,60,0.12) 0%, transparent 60%), #080c14',
      }}
    >
      {/* Orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #f97316, transparent 70%)', filter: 'blur(60px)', animation: 'float 8s ease-in-out infinite' }} />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full opacity-8"
          style={{ background: 'radial-gradient(circle, #ef4444, transparent 70%)', filter: 'blur(50px)', animation: 'float 10s ease-in-out infinite reverse' }} />
      </div>

      <div className="relative w-full max-w-md">
        {/* Card */}
        <div
          className="rounded-3xl p-8 shadow-2xl"
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            backdropFilter: 'blur(24px)',
            boxShadow: '0 32px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)',
          }}
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <div
              className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4"
              style={{
                background: 'linear-gradient(135deg, rgba(251,146,60,0.2), rgba(239,68,68,0.15))',
                border: '1px solid rgba(251,146,60,0.3)',
                boxShadow: '0 0 30px rgba(251,146,60,0.15)',
              }}
            >
              <Shield size={28} className="text-orange-400" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">Espace Admin</h1>
            <p className="text-sm mt-1" style={{ color: 'rgba(241,245,249,0.4)' }}>
              ClassMboa — Panneau d&apos;administration
            </p>
          </div>

          {/* Warning */}
          <div
            className="flex items-center gap-2.5 p-3 rounded-xl mb-6 text-xs font-semibold"
            style={{
              background: 'rgba(251,146,60,0.06)',
              border: '1px solid rgba(251,146,60,0.15)',
              color: 'rgba(251,191,36,0.8)',
            }}
          >
            <AlertTriangle size={14} className="text-orange-400 shrink-0" />
            Accès réservé aux administrateurs autorisés
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
                style={{ color: 'rgba(241,245,249,0.4)' }}>
                Email administrateur
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: focused === 'email' ? '#fb923c' : 'rgba(241,245,249,0.25)' }}>
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm font-medium focus:outline-none"
                  placeholder="admin@classmboa.cm"
                  required
                  style={fieldStyle('email')}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
                style={{ color: 'rgba(241,245,249,0.4)' }}>
                Mot de passe
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: focused === 'password' ? '#fb923c' : 'rgba(241,245,249,0.25)' }}>
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  className="w-full pl-10 pr-12 py-3.5 rounded-xl text-sm font-medium focus:outline-none"
                  placeholder="••••••••"
                  required
                  style={fieldStyle('password')}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 hover:text-white transition-colors"
                  style={{ color: 'rgba(241,245,249,0.35)' }}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="group w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-black text-sm text-white transition-all duration-300 disabled:opacity-60 mt-2"
              style={{
                background: loading
                  ? 'rgba(251,146,60,0.4)'
                  : 'linear-gradient(135deg, #f97316, #dc2626)',
                boxShadow: loading ? 'none' : '0 8px 28px rgba(249,115,22,0.4), inset 0 1px 0 rgba(255,255,255,0.12)',
              }}
            >
              {loading ? (
                <><Loader2 size={17} className="animate-spin" /> Vérification...</>
              ) : (
                <>Accéder au panneau <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" /></>
              )}
            </button>
          </form>

          <p className="text-center text-xs mt-6" style={{ color: 'rgba(241,245,249,0.2)' }}>
            Accès sécurisé — ClassMboa © {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </div>
  )
}
