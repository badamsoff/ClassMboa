import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getXPLevel, formatXP, getScoreBg } from '@/lib/utils'
import { BarChart2, Zap, BookOpen, Target, Award, TrendingUp } from 'lucide-react'

export default async function StatsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: profile },
    { data: attempts },
    { data: completions },
    { data: badges },
    { data: chapterProgress },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('quiz_attempts').select('*, quizzes(title)').eq('user_id', user.id).order('completed_at', { ascending: false }),
    supabase.from('lesson_completions').select('id').eq('user_id', user.id),
    supabase.from('user_badges').select('*, badges(*)').eq('user_id', user.id),
    supabase.from('student_progress').select('*, chapters(title, subjects(name, icon))').eq('user_id', user.id).order('last_accessed', { ascending: false }).limit(5),
  ])

  if (!profile) redirect('/login')

  const { level, title, progress } = getXPLevel(profile.xp_points)
  const totalQuizzes = attempts?.length ?? 0
  const avgScore = totalQuizzes > 0
    ? Math.round((attempts ?? []).reduce((sum: number, a: { score: number; max_score: number }) =>
        sum + (a.max_score > 0 ? (a.score / a.max_score) * 100 : 0), 0) / totalQuizzes)
    : 0
  const passedQuizzes = (attempts ?? []).filter((a: { score: number; max_score: number }) =>
    a.max_score > 0 && (a.score / a.max_score) * 100 >= 60).length

  return (
    <div className="max-w-4xl mx-auto pb-20 md:pb-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BarChart2 className="text-blue-600" size={24} />
          Mes Statistiques
        </h1>
      </div>

      <div className="bg-gradient-to-r from-blue-700 to-blue-900 rounded-3xl p-6 text-white mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <span className="text-3xl font-bold">{level}</span>
          </div>
          <div className="flex-1">
            <p className="text-blue-200 text-sm">Niveau actuel</p>
            <p className="text-2xl font-bold">{title}</p>
            <p className="text-blue-200 text-sm">{formatXP(profile.xp_points)} XP total</p>
          </div>
          <div className="text-right">
            <p className="text-4xl font-bold">{progress}%</p>
            <p className="text-blue-200 text-xs">vers niveau {level + 1}</p>
          </div>
        </div>
        <div className="h-2 bg-white/20 rounded-full mt-4 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-yellow-400 to-orange-400 rounded-full" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Quiz passés', value: totalQuizzes, icon: Target, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Score moyen', value: `${avgScore}%`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
          { label: 'Leçons faites', value: completions?.length ?? 0, icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Badges', value: badges?.length ?? 0, icon: Award, color: 'text-yellow-600', bg: 'bg-yellow-50' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="card p-4 flex items-center gap-3">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center shrink-0`}>
              <Icon size={18} className={color} />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Chapter progress */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BookOpen size={18} className="text-blue-600" />
            Progression récente
          </h2>
          {!chapterProgress || chapterProgress.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">Aucune progression</p>
          ) : (
            <div className="space-y-4">
              {chapterProgress.map((sp: {
                id: string
                chapters: { title: string; subjects: { name: string; icon: string | null } | null } | null
                lessons_completed: number
                total_lessons: number
                completion_percent: number
              }) => {
                const pct = sp.completion_percent ?? 0
                return (
                  <div key={sp.id}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium text-gray-700 block truncate">{sp.chapters?.subjects?.icon} {sp.chapters?.title}</span>
                        <span className="text-xs text-gray-400">{sp.chapters?.subjects?.name}</span>
                      </div>
                      <span className="text-xs text-gray-500 ml-2">{pct}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Recent quiz attempts */}
        <div className="card p-5">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Target size={18} className="text-green-600" />
            Historique des quiz ({passedQuizzes}/{totalQuizzes} réussis)
          </h2>
          {!attempts || attempts.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">Aucun quiz passé</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {attempts.map((a: {
                id: string
                score: number
                max_score: number
                xp_earned: number
                quizzes: { title: string } | null
                completed_at: string
              }) => {
                const pct = a.max_score > 0 ? Math.round((a.score / a.max_score) * 100) : 0
                return (
                  <div key={a.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-700 truncate">{a.quizzes?.title}</p>
                      <p className="text-xs text-gray-400">{a.score}/{a.max_score} · +{a.xp_earned} XP</p>
                    </div>
                    <span className={`badge ml-2 shrink-0 ${getScoreBg(pct)}`}>{pct}%</span>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {badges && badges.length > 0 && (
          <div className="card p-5 md:col-span-2">
            <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Award size={18} className="text-yellow-500" />
              Mes Badges
            </h2>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
              {badges.map((ub: { id: string; earned_at: string; badges: { icon: string; name: string; description: string } | null }) => (
                <div key={ub.id} title={`${ub.badges?.name}: ${ub.badges?.description}`}
                  className="flex flex-col items-center gap-1 p-3 bg-yellow-50 rounded-2xl hover:scale-105 transition-transform cursor-default">
                  <span className="text-3xl">{ub.badges?.icon}</span>
                  <span className="text-xs text-gray-600 text-center font-medium leading-tight">{ub.badges?.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
