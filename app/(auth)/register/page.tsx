'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Loader2, Mail, Lock, User, ChevronDown, ArrowRight, GraduationCap } from 'lucide-react'
import type { Class, Series } from '@/types'

export default function RegisterPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [classes, setClasses] = useState<Class[]>([])
  const [seriesList, setSeriesList] = useState<Series[]>([])
  const [focused, setFocused] = useState<string | null>(null)
  const [form, setForm] = useState({
    fullName: '', email: '', password: '', classId: '', seriesId: '',
  })

  useEffect(() => {
    const supabase = createClient()
    supabase.from('classes').select('*').order('level').then(({ data }) => {
      if (data) setClasses(data)
    })
  }, [])

  useEffect(() => {
    if (!form.classId) { setSeriesList([]); return }
    const supabase = createClient()
    supabase.from('series').select('*').eq('class_id', form.classId).then(({ data }) => {
      if (data) setSeriesList(data)
    })
  }, [form.classId])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    if (!form.classId || !form.seriesId) {
      toast.error('Veuillez sélectionner votre classe et série')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const selectedClass  = classes.find(c => c.id === form.classId)
    const selectedSeries = seriesList.find(s => s.id === form.seriesId)

    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name:   form.fullName,
          class_level: selectedClass?.name ?? '',
          series:      selectedSeries?.name ?? '',
        }
      }
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    if (data.user) {
      await supabase.from('profiles').upsert({
        id:          data.user.id,
        full_name:   form.fullName,
        email:       form.email,
        class_level: selectedClass?.name ?? '',
        series:      selectedSeries?.name ?? '',
        role:        'student',
        xp_points:   0,
        streak_days: 0,
        is_premium:  false,
        is_active:   true,
      })
      await supabase.from('notifications').insert({
        user_id: data.user.id,
        type:    'welcome',
        title:   'Bienvenue sur ClassMboa ! 👋',
        message: `Bonjour ${form.fullName} ! Commence par explorer tes matières et tes manuels scolaires.`,
        link:    '/subjects',
      })
      toast.success('Compte créé avec succès !')
      router.push('/dashboard')
      router.refresh()
    }
  }

  /* ── shared field style ── */
  function fieldStyle(name: string) {
    return {
      background: focused === name ? 'rgba(59,110,245,0.06)' : 'rgba(255,255,255,0.04)',
      border: `1.5px solid ${focused === name ? 'rgba(59,110,245,0.5)' : 'rgba(255,255,255,0.08)'}`,
      color: '#e2e8f4',
      boxShadow: focused === name ? '0 0 0 3px rgba(59,110,245,0.1)' : 'none',
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-7">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold mb-4"
          style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#6ee7b7' }}>
          <GraduationCap size={11} />
          Rejoins des milliers d&apos;élèves
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight mb-2">
          Créer un compte
        </h1>
        <p className="text-sm font-medium" style={{ color: 'rgba(226,232,244,0.45)' }}>
          Gratuit, sans carte bancaire. Commence maintenant.
        </p>
      </div>

      <form onSubmit={handleRegister} className="space-y-4">

        {/* Full name */}
        <div>
          <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
            style={{ color: 'rgba(226,232,244,0.4)' }}>Nom complet</label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
              style={{ color: focused === 'fullName' ? '#5a93f8' : 'rgba(226,232,244,0.25)' }}>
              <User size={16} />
            </div>
            <input
              name="fullName" type="text" value={form.fullName} onChange={handleChange}
              onFocus={() => setFocused('fullName')} onBlur={() => setFocused(null)}
              className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none"
              placeholder="Ton nom complet" required
              style={fieldStyle('fullName')}
            />
          </div>
        </div>

        {/* Email */}
        <div>
          <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
            style={{ color: 'rgba(226,232,244,0.4)' }}>Email</label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
              style={{ color: focused === 'email' ? '#5a93f8' : 'rgba(226,232,244,0.25)' }}>
              <Mail size={16} />
            </div>
            <input
              name="email" type="email" value={form.email} onChange={handleChange}
              onFocus={() => setFocused('email')} onBlur={() => setFocused(null)}
              className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none"
              placeholder="ton@email.com" required
              style={fieldStyle('email')}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
            style={{ color: 'rgba(226,232,244,0.4)' }}>Mot de passe</label>
          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors duration-200"
              style={{ color: focused === 'password' ? '#5a93f8' : 'rgba(226,232,244,0.25)' }}>
              <Lock size={16} />
            </div>
            <input
              name="password" type={showPassword ? 'text' : 'password'} value={form.password}
              onChange={handleChange} onFocus={() => setFocused('password')} onBlur={() => setFocused(null)}
              className="w-full pl-10 pr-12 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none"
              placeholder="Min. 6 caractères" minLength={6} required
              style={fieldStyle('password')}
            />
            <button type="button" onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 hover:text-white"
              style={{ color: 'rgba(226,232,244,0.35)' }}>
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Class + Series */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
              style={{ color: 'rgba(226,232,244,0.4)' }}>Classe</label>
            <div className="relative">
              <select
                name="classId" value={form.classId} onChange={handleChange}
                onFocus={() => setFocused('classId')} onBlur={() => setFocused(null)}
                className="w-full pl-3.5 pr-8 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none appearance-none"
                required style={fieldStyle('classId')}
              >
                <option value="" style={{ background: '#0b1020' }}>-- Classe --</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id} style={{ background: '#0b1020' }}>{c.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'rgba(226,232,244,0.35)' }} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-2 uppercase tracking-widest"
              style={{ color: 'rgba(226,232,244,0.4)' }}>Série</label>
            <div className="relative">
              <select
                name="seriesId" value={form.seriesId} onChange={handleChange}
                onFocus={() => setFocused('seriesId')} onBlur={() => setFocused(null)}
                className="w-full pl-3.5 pr-8 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 focus:outline-none appearance-none disabled:opacity-40"
                required disabled={!form.classId} style={fieldStyle('seriesId')}
              >
                <option value="" style={{ background: '#0b1020' }}>-- Série --</option>
                {seriesList.map(s => (
                  <option key={s.id} value={s.id} style={{ background: '#0b1020' }}>{s.name}</option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: 'rgba(226,232,244,0.35)' }} />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="group w-full flex items-center justify-center gap-2.5 py-3.5 rounded-xl font-black text-sm text-white transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          style={{
            background: loading ? 'rgba(16,185,129,0.4)' : 'linear-gradient(135deg, #0ea5a0, #059669)',
            boxShadow: loading ? 'none' : '0 8px 28px rgba(16,185,129,0.35), inset 0 1px 0 rgba(255,255,255,0.12)',
          }}
        >
          {loading ? (
            <><Loader2 size={17} className="animate-spin" /> Création du compte...</>
          ) : (
            <>S&apos;inscrire gratuitement <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform duration-200" /></>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3 my-6">
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
        <span className="text-xs font-semibold" style={{ color: 'rgba(226,232,244,0.3)' }}>ou</span>
        <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.07)' }} />
      </div>

      {/* Login link */}
      <div className="p-4 rounded-2xl text-center"
        style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <p className="text-sm font-medium" style={{ color: 'rgba(226,232,244,0.5)' }}>
          Déjà un compte ?{' '}
          <Link href="/login" className="font-bold transition-colors duration-200 hover:text-white"
            style={{ color: '#5a93f8' }}>
            Se connecter →
          </Link>
        </p>
      </div>
    </div>
  )
}
