'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Loader2, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react'

export default function LoginPage() {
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
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      toast.error(error.message === 'Invalid login credentials' ? 'Email ou mot de passe incorrect' : error.message)
      setLoading(false)
      return
    }
    toast.success('Connexion réussie !')
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-5"
          style={{ background: 'rgba(59,110,245,0.12)', border: '1px solid rgba(59,110,245,0.25)', color: '#93c5fd' }}>
          <Sparkles size={10} className="text-yellow-400" />
          Bon retour parmi nous !
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight mb-2">
          Connexion
        </h1>
        <p className="text-sm font-medium" style={{ color: 'rgba(226,232,244,0.45)' }}>
          Accède à tes cours et continue ta progression
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
            style={{ color: 'rgba(226,232,244,0.4)' }}>
            Email
          </label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
              style={{ color: focused === 'email' ? '#5a93f8' : 'rgba(226,232,244,0.25)' }}>
              <Mail size={16} />
            </div>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onFocus={() => setFocused('email')}
              onBlur={() => setFocused(null)}
              className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none"
              placeholder="ton@email.com"
              required
              style={{
                background: focused === 'email' ? 'rgba(59,110,245,0.06)' : 'rgba(255,255,255,0.04)',
                border: `1.5px solid ${focused === 'email' ? 'rgba(59,110,245,0.5)' : 'rgba(255,255,255,0.08)'}`,
                color: '#e2e8f4',
                boxShadow: focused === 'email' ? '0 0 0 3px rgba(59,110,245,0.1)' : 'none',
              }}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-bold uppercase tracking-widest"
              style={{ color: 'rgba(226,232,244,0.4)' }}>
              Mot de passe
            </label>
            <button type="button"
              className="text-xs font-semibold transition-colors duration-200 hover:text-white"
              style={{ color: 'rgba(91,147,248,0.7)' }}>
              Oublié ?
            </button>
          </div>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
              style={{ color: focused === 'password' ? '#5a93f8' : 'rgba(226,232,244,0.25)' }}>
              <Lock size={16} />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={() => setFocused('password')}
              onBlur={() => setFocused(null)}
              className="w-full pl-10 pr-12 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none"
              placeholder="••••••••"
              required
              style={{
                background: focused === 'password' ? 'rgba(59,110,245,0.06)' : 'rgba(255,255,255,0.04)',
                border: `1.5px solid ${focused === 'password' ? 'rgba(59,110,245,0.5)' : 'rgba(255,255,255,0.08)'}`,
                color: '#e2e8f4',
                boxShadow: focused === 'password' ? '0 0 0 3px rgba(59,110,245,0.1)' : 'none',
              }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 hover:text-white"
              style={{ color: 'rgba(226,232,244,0.35)' }}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="group w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-black text-sm text-white transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          style={{
            background: loading
              ? 'rgba(59,110,245,0.5)'
              : 'linear-gradient(135deg, #3b6ef5, #1d3fcc)',
            boxShadow: loading ? 'none' : '0 8px 28px rgba(59,110,245,0.45), inset 0 1px 0 rgba(255,255,255,0.12)',
            transform: loading ? 'none' : undefined,
          }}
        >
          {loading ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Connexion en cours...
            </>
          ) : (
            <>
              Se connecter
              <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform duration-200" />
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
        <span className="text-xs font-semibold" style={{ color: 'rgba(226,232,244,0.3)' }}>ou</span>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
      </div>

      {/* Register link */}
      <div
        className="p-4 rounded-2xl text-center"
        style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}
      >
        <p className="text-sm font-medium" style={{ color: 'rgba(226,232,244,0.5)' }}>
          Pas encore de compte ?{' '}
          <Link
            href="/register"
            className="font-bold transition-colors duration-200 hover:text-white"
            style={{ color: '#5a93f8' }}
          >
            Créer un compte gratuit →
          </Link>
        </p>
      </div>
    </div>
  )
}
