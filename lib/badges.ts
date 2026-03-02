import { SupabaseClient } from '@supabase/supabase-js'
import { getXPLevel } from './utils'

export async function checkAndAwardBadges(supabase: SupabaseClient, userId: string) {
  const [
    { data: profile },
    { count: lessonsCount },
    { data: attempts },
    { data: alreadyEarned },
  ] = await Promise.all([
    supabase.from('profiles').select('xp_points, streak_days').eq('id', userId).single(),
    supabase.from('lesson_completions').select('*', { count: 'exact', head: true }).eq('user_id', userId),
    supabase.from('quiz_attempts').select('score, max_score').eq('user_id', userId),
    supabase.from('user_badges').select('badge_id, badges(name)').eq('user_id', userId),
  ])

  if (!profile) return

  const earnedNames = new Set((alreadyEarned ?? []).map((ub: { badges: { name: string } | null }) => ub.badges?.name))
  const { level } = getXPLevel(profile.xp_points)
  const totalLessons = lessonsCount ?? 0
  const passedQuizzes = (attempts ?? []).filter((a: { score: number; max_score: number }) =>
    a.max_score > 0 && (a.score / a.max_score) * 100 >= 60).length
  const perfectQuizzes = (attempts ?? []).filter((a: { score: number; max_score: number }) =>
    a.max_score > 0 && a.score === a.max_score).length

  const toAward: string[] = []

  // Lessons
  if (totalLessons >= 1) toAward.push('Premier pas')
  if (totalLessons >= 10) toAward.push('Studieux')
  if (totalLessons >= 50) toAward.push('Assidu')

  // Quizzes passed
  if (passedQuizzes >= 1) toAward.push('Quizzeur')
  if (passedQuizzes >= 10) toAward.push('Expert Quiz')
  if (passedQuizzes >= 25) toAward.push('Maître des quiz')

  // Perfect quiz
  if (perfectQuizzes >= 1) toAward.push('Perfectionniste')

  // Streak
  if (profile.streak_days >= 3) toAward.push('Série de 3')
  if (profile.streak_days >= 7) toAward.push('Série de 7')
  if (profile.streak_days >= 14) toAward.push('Série de 14')
  if (profile.streak_days >= 30) toAward.push('Série de 30')

  // Level
  if (level >= 3) toAward.push('Niveau 3')
  if (level >= 5) toAward.push('Niveau 5')
  if (level >= 7) toAward.push('Niveau 7')

  const newBadges = toAward.filter(name => !earnedNames.has(name))

  for (const badgeName of newBadges) {
    await supabase.rpc('award_badge_if_new', { p_user_id: userId, p_badge_name: badgeName }).catch(() => null)

    // Fetch badge info for notification
    const { data: badge } = await supabase.from('badges').select('icon, name').eq('name', badgeName).single()
    if (badge) {
      await supabase.from('notifications').insert({
        user_id: userId,
        type: 'badge_earned',
        title: `Nouveau badge débloqué ! ${badge.icon}`,
        message: `Tu as gagné le badge "${badge.name}"`,
        link: '/stats',
      })
    }
  }
}
