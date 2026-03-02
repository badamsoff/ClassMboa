import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DailyObjectivesClient from '@/components/dashboard/DailyObjectivesClient'

export default async function DailyObjectivesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = new Date().toISOString().split('T')[0]

  // Get or create daily objectives
  let { data: daily } = await supabase
    .from('daily_objectives')
    .select('*')
    .eq('user_id', user.id)
    .eq('date', today)
    .single()

  if (!daily) {
    // Generate 3 random objectives
    const objectiveTemplates = [
      { id: 'lesson_1', label: 'Terminer 1 leçon', type: 'lesson', target: 1, xp: 20 },
      { id: 'lesson_3', label: 'Terminer 3 leçons', type: 'lesson', target: 3, xp: 50 },
      { id: 'quiz_1', label: 'Passer 1 quiz', type: 'quiz', target: 1, xp: 30 },
      { id: 'quiz_pass', label: 'Réussir 1 quiz (≥60%)', type: 'quiz_pass', target: 1, xp: 40 },
      { id: 'perfect', label: 'Avoir 100% à un quiz', type: 'quiz_perfect', target: 1, xp: 75 },
      { id: 'streak', label: 'Maintenir ton streak', type: 'streak', target: 1, xp: 15 },
    ]
    // Pick 3 deterministically based on day of week
    const day = new Date().getDay()
    const picked = [
      objectiveTemplates[day % objectiveTemplates.length],
      objectiveTemplates[(day + 2) % objectiveTemplates.length],
      objectiveTemplates[(day + 4) % objectiveTemplates.length],
    ].map(o => ({ ...o, completed: false }))

    const { data: created } = await supabase
      .from('daily_objectives')
      .insert({ user_id: user.id, date: today, objectives: picked })
      .select()
      .single()
    daily = created
  }

  // Count today's completions for progress
  const startOfDay = `${today}T00:00:00.000Z`
  const endOfDay = `${today}T23:59:59.999Z`

  const [{ count: lessonsToday }, { data: attemptsToday }] = await Promise.all([
    supabase.from('lesson_completions').select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('completed_at', startOfDay)
      .lte('completed_at', endOfDay),
    supabase.from('quiz_attempts').select('score, max_score')
      .eq('user_id', user.id)
      .gte('completed_at', startOfDay)
      .lte('completed_at', endOfDay),
  ])

  const progress = {
    lessons: lessonsToday ?? 0,
    quizzes: (attemptsToday ?? []).length,
    quizzesPassed: (attemptsToday ?? []).filter((a: { score: number; max_score: number }) =>
      a.max_score > 0 && (a.score / a.max_score) * 100 >= 60).length,
    quizzesPerfect: (attemptsToday ?? []).filter((a: { score: number; max_score: number }) =>
      a.max_score > 0 && a.score === a.max_score).length,
  }

  return <DailyObjectivesClient daily={daily} progress={progress} userId={user.id} />
}
