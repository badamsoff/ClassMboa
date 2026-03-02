import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Clock, Trophy, Zap, ChevronRight, ShieldCheck } from 'lucide-react'

export default async function ExamPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: examQuizzes }, { data: attempts }] = await Promise.all([
    supabase.from('quizzes').select(`
      id, title, description, time_limit_minutes, passing_score, xp_reward,
      chapters(id, title, subjects(id, name, icon))
    `).eq('is_exam_prep', true).order('created_at'),
    supabase.from('quiz_attempts').select('quiz_id, score, max_score').eq('user_id', user.id),
  ])

  // Best score per quiz
  const bestByQuiz: Record<string, number> = {}
  for (const a of (attempts ?? [])) {
    const pct = a.max_score > 0 ? Math.round((a.score / a.max_score) * 100) : 0
    if (!bestByQuiz[a.quiz_id] || pct > bestByQuiz[a.quiz_id]) bestByQuiz[a.quiz_id] = pct
  }

  const fullExams = (examQuizzes ?? []).filter((q: { time_limit_minutes: number | null }) => (q.time_limit_minutes ?? 0) >= 30)
  const practiceExams = (examQuizzes ?? []).filter((q: { time_limit_minutes: number | null }) => (q.time_limit_minutes ?? 0) < 30)

  return (
    <div className="max-w-3xl mx-auto pb-20 md:pb-0 space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 rounded-3xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl">📋</div>
          <div>
            <h1 className="text-2xl font-bold">Mode Examen</h1>
            <p className="text-red-200 text-sm">Simulations BAC · Conditions réelles</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mt-4">
          {[
            { label: 'Épreuves', value: fullExams.length.toString() },
            { label: 'Pratiques', value: practiceExams.length.toString() },
            { label: 'Tentatives', value: (attempts?.length ?? 0).toString() },
          ].map(({ label, value }) => (
            <div key={label} className="bg-white/10 rounded-xl p-3 text-center">
              <p className="text-xl font-bold">{value}</p>
              <p className="text-xs text-red-200">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Rules */}
      <div className="card p-5 border-l-4 border-orange-400">
        <h2 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
          <ShieldCheck size={18} className="text-orange-500" />
          Règles du mode examen
        </h2>
        <ul className="text-sm text-gray-600 dark:text-gray-400 space-y-1.5">
          <li>• <strong>Chronomètre actif</strong> : le quiz se soumet automatiquement à la fin du temps</li>
          <li>• <strong>Pas d&apos;indices</strong> : les explications sont affichées uniquement après la soumission</li>
          <li>• <strong>Score minimum</strong> requis pour valider et gagner les XP complets</li>
          <li>• Les résultats sont sauvegardés et comptent pour ton classement</li>
        </ul>
      </div>

      {/* Full exams */}
      {fullExams.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Trophy size={18} className="text-red-600" />
            Épreuves blanches BAC
          </h2>
          <div className="space-y-3">
            {fullExams.map((quiz: {
              id: string
              title: string
              description: string | null
              time_limit_minutes: number | null
              passing_score: number
              xp_reward: number
              chapters: { id: string; title: string; subjects: { id: string; name: string; icon: string | null } | null } | null
            }) => {
              const best = bestByQuiz[quiz.id]
              const passed = best !== undefined && best >= quiz.passing_score
              return (
                <Link key={quiz.id} href={`/quiz/${quiz.id}`}
                  className="card p-5 flex items-center gap-4 hover:shadow-md transition-all group block">
                  <div className="w-14 h-14 bg-red-100 dark:bg-red-900/30 rounded-2xl flex items-center justify-center text-3xl shrink-0">
                    {quiz.chapters?.subjects?.icon ?? '📋'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="font-bold text-gray-900 dark:text-white text-sm">{quiz.title}</p>
                      {passed && <span className="badge bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px]">Réussi ✓</span>}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{quiz.chapters?.subjects?.name} · {quiz.chapters?.title}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                      <span className="flex items-center gap-1"><Clock size={12} /> {quiz.time_limit_minutes} min</span>
                      <span className="flex items-center gap-1"><Trophy size={12} /> Score requis: {quiz.passing_score}%</span>
                      <span className="flex items-center gap-1"><Zap size={12} /> +{quiz.xp_reward} XP</span>
                      {best !== undefined && (
                        <span className={`font-semibold ${best >= quiz.passing_score ? 'text-green-600' : 'text-orange-500'}`}>
                          Meilleur: {best}%
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-gray-300 dark:text-gray-600 group-hover:text-red-500 shrink-0 transition-colors" />
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Practice */}
      {practiceExams.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Clock size={18} className="text-blue-600" />
            Quiz chronométrés
          </h2>
          <div className="space-y-3">
            {practiceExams.map((quiz: {
              id: string
              title: string
              description: string | null
              time_limit_minutes: number | null
              passing_score: number
              xp_reward: number
              chapters: { id: string; title: string; subjects: { id: string; name: string; icon: string | null } | null } | null
            }) => {
              const best = bestByQuiz[quiz.id]
              return (
                <Link key={quiz.id} href={`/quiz/${quiz.id}`}
                  className="card p-4 flex items-center gap-4 hover:shadow-md transition-all group block">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-2xl shrink-0">
                    {quiz.chapters?.subjects?.icon ?? '⏱'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 dark:text-white text-sm">{quiz.title}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-gray-400">
                      <span><Clock size={11} className="inline mr-0.5" />{quiz.time_limit_minutes} min</span>
                      <span>+{quiz.xp_reward} XP</span>
                      {best !== undefined && <span className={best >= quiz.passing_score ? 'text-green-600 font-medium' : 'text-orange-500 font-medium'}>Meilleur: {best}%</span>}
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-gray-300 dark:text-gray-600 group-hover:text-blue-500 shrink-0" />
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {examQuizzes?.length === 0 && (
        <div className="card p-12 text-center">
          <p className="text-gray-400 dark:text-gray-500">Aucune épreuve disponible pour le moment</p>
        </div>
      )}
    </div>
  )
}
