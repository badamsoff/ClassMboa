import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getXPLevel, formatXP } from '@/lib/utils'
import { Award } from 'lucide-react'

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: badges }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('user_badges').select('*, badges(*)').eq('user_id', user.id).order('earned_at', { ascending: false }),
  ])

  if (!profile) redirect('/login')

  const { level, title, progress } = getXPLevel(profile.xp_points)

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Mon Profil</h1>

      <div className="bg-gradient-to-br from-blue-700 to-blue-900 rounded-3xl p-6 text-white mb-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl font-bold">
            {profile.full_name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-2xl font-bold">{profile.full_name}</h2>
            <p className="text-blue-200">
              {profile.class_level}{profile.series ? ` · Série ${profile.series}` : ''}
            </p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-2xl font-bold">{level}</p>
            <p className="text-blue-200 text-xs">Niveau</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-2xl font-bold">{formatXP(profile.xp_points)}</p>
            <p className="text-blue-200 text-xs">XP</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-2xl font-bold">🔥{profile.streak_days}</p>
            <p className="text-blue-200 text-xs">Jours</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs text-blue-200 mb-1">
            <span>{title}</span>
            <span>{progress}% vers niveau {level + 1}</span>
          </div>
          <div className="h-2 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {badges && badges.length > 0 && (
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Award size={18} className="text-yellow-500" />Badges ({badges.length})
          </h2>
          <div className="grid grid-cols-4 gap-3">
            {badges.map((ub: { id: string; badges: { icon: string; name: string } | null }) => (
              <div key={ub.id} className="flex flex-col items-center gap-1 p-3 bg-yellow-50 rounded-2xl">
                <span className="text-3xl">{ub.badges?.icon}</span>
                <span className="text-xs text-gray-600 text-center">{ub.badges?.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
