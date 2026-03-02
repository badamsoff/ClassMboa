import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import Link from 'next/link'
import { ChevronRight, CheckCircle2, BookOpen, Play, Layers } from 'lucide-react'

export default async function ChapterDetailPage({ params }: { params: Promise<{ chapterId: string }> }) {
  const { chapterId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: chapter }, { data: completions }] = await Promise.all([
    supabase.from('chapters').select(`
      *, subjects(id, name, icon, color),
      lessons(*),
      quizzes(id, title, xp_reward, time_limit_minutes, passing_score)
    `).eq('id', chapterId).single(),
    supabase.from('lesson_completions').select('lesson_id').eq('user_id', user.id),
  ])

  if (!chapter) notFound()

  const completedIds = new Set((completions ?? []).map((c: { lesson_id: string }) => c.lesson_id))
  const lessons = [...(chapter.lessons ?? [])].sort((a: { order_index: number }, b: { order_index: number }) => a.order_index - b.order_index)

  return (
    <div className="max-w-3xl mx-auto pb-20 md:pb-0">
      <nav className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-4 flex-wrap">
        <Link href="/subjects" className="hover:text-blue-600">Matières</Link>
        <ChevronRight size={14} />
        <Link href={`/subjects/${chapter.subjects?.id}`} className="hover:text-blue-600">{chapter.subjects?.name}</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 dark:text-white font-medium">{chapter.title}</span>
      </nav>

      <div className="card p-6 mb-4">
        <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-1">{chapter.title}</h1>
        {chapter.description && <p className="text-gray-500 dark:text-gray-400 text-sm">{chapter.description}</p>}
        <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
          <span>{lessons.length} leçon{lessons.length > 1 ? 's' : ''}</span>
          <span>{completedIds.size} terminée{completedIds.size > 1 ? 's' : ''}</span>
        </div>
        <div className="mt-4">
          <Link href={`/flashcards/${chapterId}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-100 dark:hover:bg-purple-950/50 transition-colors">
            <Layers size={15} />
            Fiches de révision
          </Link>
        </div>
      </div>

      <div className="card divide-y divide-gray-50 mb-4">
        {lessons.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">Aucune leçon dans ce chapitre</div>
        ) : (
          lessons.map((lesson: { id: string; title: string; duration_minutes: number; order_index: number }, idx: number) => {
            const done = completedIds.has(lesson.id)
            return (
              <Link key={lesson.id} href={`/lessons/${lesson.id}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0 ${done ? 'bg-green-100' : 'bg-gray-100'}`}>
                  {done ? <CheckCircle2 size={18} className="text-green-600" /> : '📖'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm ${done ? 'text-gray-500' : 'text-gray-900'}`}>{idx + 1}. {lesson.title}</p>
                  {lesson.duration_minutes > 0 && (
                    <p className="text-xs text-gray-400 mt-0.5">⏱ {lesson.duration_minutes} min</p>
                  )}
                </div>
                {done ? (
                  <span className="text-xs text-green-600 font-medium shrink-0">Terminé</span>
                ) : (
                  <Play size={16} className="text-gray-300 group-hover:text-blue-500 shrink-0" />
                )}
              </Link>
            )
          })
        )}
      </div>

      {chapter.quizzes && chapter.quizzes.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <BookOpen size={18} className="text-blue-600" />
            Quiz du chapitre
          </h2>
          <div className="space-y-3">
            {chapter.quizzes.map((quiz: { id: string; title: string; xp_reward: number; time_limit_minutes: number | null; passing_score: number }) => (
              <Link key={quiz.id} href={`/quiz/${quiz.id}`}
                className="card p-4 flex items-center gap-4 hover:shadow-md transition-all group block">
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center text-2xl shrink-0">📝</div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{quiz.title}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                    {quiz.time_limit_minutes && <span>⏱ {quiz.time_limit_minutes} min</span>}
                    <span>🎯 Score requis: {quiz.passing_score}%</span>
                    <span>⚡ +{quiz.xp_reward} XP</span>
                  </div>
                </div>
                <ChevronRight size={18} className="text-gray-300 group-hover:text-blue-500 shrink-0" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
