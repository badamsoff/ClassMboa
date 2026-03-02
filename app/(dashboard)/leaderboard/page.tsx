import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { formatXP, getXPLevel } from '@/lib/utils'
import { Trophy } from 'lucide-react'

export default async function LeaderboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: students } = await supabase
    .from('profiles')
    .select('id, full_name, xp_points, streak_days, class_level, series')
    .order('xp_points', { ascending: false })
    .limit(50)

  const currentUserRank = (students ?? []).findIndex((s: { id: string }) => s.id === user.id)

  const medalEmojis = ['🥇', '🥈', '🥉']

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Trophy className="text-yellow-500" size={24} />
          Classement général
        </h1>
        <p className="text-gray-500 text-sm mt-1">Les meilleurs élèves de ClassMboa</p>
      </div>

      {currentUserRank >= 0 && (
        <div className="bg-blue-700 text-white rounded-2xl p-4 mb-4 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center font-bold">
            #{currentUserRank + 1}
          </div>
          <div>
            <p className="font-semibold">Votre position</p>
            <p className="text-blue-200 text-sm">{formatXP((students ?? [])[currentUserRank]?.xp_points ?? 0)} XP</p>
          </div>
        </div>
      )}

      <div className="card divide-y divide-gray-50">
        {(students ?? []).map((student: {
          id: string
          full_name: string
          xp_points: number
          streak_days: number
          class_level: string | null
          series: string | null
        }, idx: number) => {
          const isMe = student.id === user.id
          const { level } = getXPLevel(student.xp_points)
          return (
            <div key={student.id}
              className={`flex items-center gap-3 p-4 transition-colors ${isMe ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
              <div className="w-8 text-center shrink-0">
                {idx < 3 ? (
                  <span className="text-xl">{medalEmojis[idx]}</span>
                ) : (
                  <span className={`font-bold text-sm ${idx < 10 ? 'text-gray-700' : 'text-gray-400'}`}>
                    #{idx + 1}
                  </span>
                )}
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center font-bold text-blue-700 text-sm shrink-0">
                {student.full_name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-semibold text-sm ${isMe ? 'text-blue-700' : 'text-gray-900'}`}>
                  {student.full_name} {isMe && '(Vous)'}
                </p>
                <p className="text-xs text-gray-400">
                  {student.class_level}{student.series ? ` · Série ${student.series}` : ''} · Niv. {level}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-bold text-gray-900 text-sm">{formatXP(student.xp_points)} XP</p>
                {student.streak_days > 0 && (
                  <p className="text-xs text-orange-500">🔥 {student.streak_days}j</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
