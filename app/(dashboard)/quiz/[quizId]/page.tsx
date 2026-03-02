import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import QuizPlayer from '@/components/quiz/QuizPlayer'

export default async function QuizPage({ params }: { params: Promise<{ quizId: string }> }) {
  const { quizId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: quiz }, { data: questions }, { data: bestAttempt }] = await Promise.all([
    supabase.from('quizzes').select('*, chapters(id, title, subjects(name, id))').eq('id', quizId).single(),
    supabase.from('quiz_questions').select('*').eq('quiz_id', quizId).order('order_index'),
    supabase.from('quiz_attempts').select('score, max_score, xp_earned, completed_at')
      .eq('user_id', user.id).eq('quiz_id', quizId)
      .order('score', { ascending: false }).limit(1).maybeSingle(),
  ])

  if (!quiz || !questions || questions.length === 0) notFound()

  return (
    <QuizPlayer
      quiz={quiz}
      questions={questions}
      userId={user.id}
      bestAttempt={bestAttempt}
    />
  )
}
