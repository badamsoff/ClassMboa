import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { subjectColor, getScoreBg } from '@/lib/utils'
import { ChevronRight, BookOpen, CheckCircle2, Play, ClipboardList } from 'lucide-react'

export default async function SubjectDetailPage({ params }: { params: Promise<{ subjectId: string }> }) {
  const { subjectId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: subject }, { data: chapters }, { data: completions }, { data: quizAttempts }] = await Promise.all([
    supabase.from('subjects').select('*').eq('id', subjectId).single(),
    supabase.from('chapters').select('*, lessons(id), quizzes(id, title, xp_reward, passing_score)').eq('subject_id', subjectId).order('order_index'),
    supabase.from('lesson_completions').select('lesson_id').eq('user_id', user.id),
    supabase.from('quiz_attempts').select('quiz_id, score, max_score').eq('user_id', user.id),
  ])

  if (!subject) notFound()

  const completedLessonIds = new Set((completions ?? []).map((c: { lesson_id: string }) => c.lesson_id))
  const bestAttempts = new Map<string, number>()
  ;(quizAttempts ?? []).forEach((a: { quiz_id: string; score: number; max_score: number }) => {
    const pct = a.max_score > 0 ? Math.round((a.score / a.max_score) * 100) : 0
    if (!bestAttempts.has(a.quiz_id) || (bestAttempts.get(a.quiz_id) ?? 0) < pct) {
      bestAttempts.set(a.quiz_id, pct)
    }
  })

  const colors = subjectColor(subject.color)
  const totalLessons = (chapters ?? []).reduce((sum: number, c: { lessons: { id: string }[] }) => sum + c.lessons.length, 0)
  const doneCount = (chapters ?? []).reduce((sum: number, c: { lessons: { id: string }[] }) =>
    sum + c.lessons.filter((l: { id: string }) => completedLessonIds.has(l.id)).length, 0)

  return (
    <div className="max-w-3xl mx-auto pb-20 md:pb-0">
      <nav className="flex items-center gap-1 text-sm text-gray-500 mb-4">
        <Link href="/subjects" className="hover:text-blue-600">Matières</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 font-medium">{subject.name}</span>
      </nav>

      <div className={`${colors.bg} ${colors.border} border rounded-3xl p-6 mb-6`}>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-3xl shadow-sm">
            {subject.icon ?? '📚'}
          </div>
          <div className="flex-1">
            <h1 className={`text-2xl font-bold ${colors.text}`}>{subject.name}</h1>
            <p className="text-gray-600 text-sm mt-0.5">{subject.description}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span>{chapters?.length ?? 0} chapitres</span>
              <span>{doneCount}/{totalLessons} leçons</span>
            </div>
          </div>
        </div>
        {totalLessons > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-600 mb-1">
              <span>Progression</span>
              <span>{Math.round((doneCount / totalLessons) * 100)}%</span>
            </div>
            <div className="h-2.5 bg-white/60 rounded-full overflow-hidden">
              <div className={`h-full rounded-full bg-current ${colors.text} transition-all`}
                style={{ width: `${Math.round((doneCount / totalLessons) * 100)}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3">
        {(chapters ?? []).map((chapter: {
          id: string
          title: string
          description: string | null
          order_index: number
          lessons: { id: string }[]
          quizzes: { id: string; title: string; xp_reward: number; passing_score: number }[]
        }, idx: number) => {
          const chDone = chapter.lessons.filter((l) => completedLessonIds.has(l.id)).length
          const chPct = chapter.lessons.length > 0 ? Math.round((chDone / chapter.lessons.length) * 100) : 0
          const isComplete = chapter.lessons.length > 0 && chPct === 100

          return (
            <div key={chapter.id} className="card overflow-hidden">
              <Link href={`/chapters/${chapter.id}`} className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${isComplete ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                  {isComplete ? <CheckCircle2 size={20} /> : idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900">{chapter.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{chapter.lessons.length} leçon{chapter.lessons.length > 1 ? 's' : ''} · {chDone}/{chapter.lessons.length} terminées</p>
                  {chapter.lessons.length > 0 && (
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden mt-2">
                      <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${chPct}%` }} />
                    </div>
                  )}
                </div>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 shrink-0" />
              </Link>

              {chapter.quizzes.length > 0 && (
                <div className="border-t border-gray-50 px-4 pb-3 pt-2 space-y-2">
                  {chapter.quizzes.map((quiz) => {
                    const best = bestAttempts.get(quiz.id)
                    const passed = best !== undefined && best >= quiz.passing_score
                    return (
                      <Link key={quiz.id} href={`/quiz/${quiz.id}`}
                        className="flex items-center gap-3 py-2 px-3 bg-gray-50 rounded-xl hover:bg-blue-50 transition-colors group/quiz">
                        <ClipboardList size={16} className={passed ? 'text-green-600' : 'text-blue-500'} />
                        <span className="text-sm font-medium text-gray-700 flex-1 truncate">{quiz.title}</span>
                        {best !== undefined ? (
                          <span className={`badge ${getScoreBg(best)}`}>{best}%</span>
                        ) : (
                          <span className="badge bg-blue-100 text-blue-700 flex items-center gap-1">
                            <Play size={10} />+{quiz.xp_reward} XP
                          </span>
                        )}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>

      {(!chapters || chapters.length === 0) && (
        <div className="card p-12 text-center">
          <BookOpen size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-400">Aucun chapitre pour cette matière pour l&apos;instant.</p>
        </div>
      )}
    </div>
  )
}
