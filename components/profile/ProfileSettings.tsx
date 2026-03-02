'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Loader2, User, Settings, Camera, Upload } from 'lucide-react'
import Image from 'next/image'
import type { Profile, Class, Series } from '@/types'

export default function ProfileSettings({
  profile,
  classes,
  seriesList,
}: {
  profile: Profile
  classes: Class[]
  seriesList: Series[]
}) {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [loading, setLoading] = useState(false)
  const [avatarLoading, setAvatarLoading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url)
  const [selectedClassId, setSelectedClassId] = useState('')
  const [selectedSeriesId, setSelectedSeriesId] = useState('')
  const [form, setForm] = useState({ fullName: profile.full_name })
  const [filteredSeries, setFilteredSeries] = useState<Series[]>([])

  useEffect(() => {
    if (profile.class_level) {
      const cls = classes.find(c => c.name === profile.class_level)
      if (cls) setSelectedClassId(cls.id)
    }
  }, [classes, profile.class_level])

  useEffect(() => {
    const filtered = seriesList.filter(s => s.class_id === selectedClassId)
    setFilteredSeries(filtered)
    if (profile.series && !selectedSeriesId) {
      const ser = filtered.find(s => s.name === profile.series)
      if (ser) setSelectedSeriesId(ser.id)
    }
  }, [selectedClassId, seriesList, profile.series, selectedSeriesId])

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image trop grande (max 5 Mo)')
      return
    }

    setAvatarLoading(true)
    const supabase = createClient()
    const ext = file.name.split('.').pop()
    const path = `${profile.id}/avatar.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true })

    if (uploadError) {
      toast.error('Erreur upload: ' + uploadError.message)
      setAvatarLoading(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(path)
    const urlWithCache = publicUrl + '?t=' + Date.now()

    const { error: updateError } = await supabase
      .from('profiles')
      .update({ avatar_url: publicUrl })
      .eq('id', profile.id)

    if (updateError) {
      toast.error('Erreur mise à jour profil')
    } else {
      setAvatarUrl(urlWithCache)
      toast.success('Photo de profil mise à jour !')
      router.refresh()
    }
    setAvatarLoading(false)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()

    const selectedClass = classes.find(c => c.id === selectedClassId)
    const selectedSeries = filteredSeries.find(s => s.id === selectedSeriesId)

    const { error } = await supabase.from('profiles').update({
      full_name: form.fullName,
      class_level: selectedClass?.name ?? profile.class_level,
      series: selectedSeries?.name ?? profile.series,
    }).eq('id', profile.id)

    if (error) {
      toast.error('Erreur lors de la sauvegarde')
    } else {
      // Create notification
      await supabase.from('notifications').insert({
        user_id: profile.id,
        type: 'system',
        title: 'Profil mis à jour',
        message: 'Vos informations de profil ont été enregistrées avec succès.',
        link: '/profile',
      })
      toast.success('Profil mis à jour !')
      router.refresh()
    }
    setLoading(false)
  }

  const initials = profile.full_name.charAt(0).toUpperCase()

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Settings size={24} className="text-gray-600" />
          Paramètres
        </h1>
      </div>

      {/* Avatar section */}
      <div className="card p-6 mb-4">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <Camera size={18} className="text-blue-600" />
          Photo de profil
        </h2>
        <div className="flex items-center gap-5">
          <div className="relative group">
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-blue-700 flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt="Avatar"
                  width={80}
                  height={80}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            {avatarLoading && (
              <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                <Loader2 size={20} className="text-white animate-spin" />
              </div>
            )}
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleAvatarChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarLoading}
              className="btn-secondary flex items-center gap-2 text-sm"
            >
              <Upload size={15} />
              Changer la photo
            </button>
            <p className="text-xs text-gray-400 mt-1.5">JPG, PNG ou WebP · max 5 Mo</p>
          </div>
        </div>
      </div>

      {/* Info section */}
      <div className="card p-6 mb-4">
        <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <User size={18} className="text-blue-600" />
          Informations personnelles
        </h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Nom complet</label>
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              type="text"
              className="input-field"
              required
            />
          </div>
          <div>
            <label className="label">Adresse e-mail</label>
            <input
              value={profile.email}
              type="email"
              className="input-field bg-gray-50 cursor-not-allowed"
              disabled
            />
            <p className="text-xs text-gray-400 mt-1">L&apos;email ne peut pas être modifié</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Classe</label>
              <select
                value={selectedClassId}
                onChange={e => { setSelectedClassId(e.target.value); setSelectedSeriesId('') }}
                className="input-field"
              >
                <option value="">-- Classe --</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Série</label>
              <select
                value={selectedSeriesId}
                onChange={e => setSelectedSeriesId(e.target.value)}
                className="input-field"
                disabled={!selectedClassId}
              >
                <option value="">-- Série --</option>
                {filteredSeries.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <User size={16} />}
            Sauvegarder les modifications
          </button>
        </form>
      </div>

      {/* Role card */}
      <div className="card p-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-xl">
          {profile.role === 'admin' ? '🛡️' : '🎓'}
        </div>
        <div>
          <p className="font-semibold text-gray-900 capitalize">
            {profile.role === 'admin' ? 'Administrateur' : 'Étudiant'}
          </p>
          <p className="text-xs text-gray-500">Rôle du compte · {profile.xp_points} XP · {profile.streak_days} jours de suite</p>
        </div>
      </div>
    </div>
  )
}
