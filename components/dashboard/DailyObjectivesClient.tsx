'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Target, CheckCircle2, Circle, Zap, BookOpen, Trophy, Flame } from 'lucide-react'
import Link from 'next/link'

interface Objective {
  id: string
  label: string
  type: string
  target: number
  xp: number
  completed: boolean
}

interface DailyRecord {
  id: string
  objectives: Objective[]
  completed_count: number
  xp_bonus_claimed: boolean
}

interface Progress {
  lessons: number
  quizzes: number
  quizzesPassed: number
  quizzesPerfect: number
}

function objectiveProgress(obj: Objective, progress: Progress): number {
  switch (obj.type) {
    case 'lesson': return Math.min(progress.lessons, obj.target)
    case 'quiz': return Math.min(progress.quizzes, obj.target)
    case 'quiz_pass': return Math.min(progress.quizzesPassed, obj.target)
    case 'quiz_perfect': return Math.min(progress.quizzesPerfect, obj.target)
    case 'streak': return 1 // streak is always "maintained" for today
    default: return 0
  }
}

function typeIcon(type: string) {
  switch (type) {
    case 'lesson': return <BookOpen size={18} className="text-green-500" />
    case 'quiz': case 'quiz_pass': case 'quiz_perfect': return <Trophy size={18} className="text-yellow-500" />
    case 'streak': return <Flame size={18} className="text-orange-500" />
    default: return <Target size={18} className="text-blue-500" />
  }
}

export default function DailyObjectivesClient({
  daily,
  progress,
  userId,
}: {
  daily: DailyRecord
  progress: Progress
  userId: string
}) {
  const router = useRouter()
  const [claiming, setClaiming] = useState(false)
  const objectives: Objective[] = daily.objectives

  const completedObjectives = objectives.filter(o => objectiveProgress(o, progress) >= o.target)
  const allDone = completedObjectives.length === objectives.length
  const totalXpBonus = objectives.reduce((s, o) => s + o.xp, 0)

  async function claimBonus() {
    if (claiming || daily.xp_bonus_claimed || !allDone) return
    setClaiming(true)
    const supabase = createClient()

    await supabase.from('daily_objectives')
      .update({ xp_bonus_claimed: true, completed_count: objectives.length })
      .eq('id', daily.id)

    await supabase.rpc('add_xp', { p_user_id: userId, p_xp: totalXpBonus }).catch(() => null)

    await supabase.from('notifications').insert({
      user_id: userId,
      type: 'streak',
      title: 'Objectifs journaliers accomplis ! 🎯',
      message: `Tu as complété tous tes objectifs du jour · +${totalXpBonus} XP bonus`,
      link: '/objectives',
    })

    toast.success(`+${totalXpBonus} XP ! Objectifs du jour accomplis !`)
    setClaiming(false)
    router.refresh()
  }

  return (
    <div className="max-w-xl mx-auto pb-20 md:pb-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Target size={24} className="text-blue-600" />
          Objectifs du jour
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          {completedObjectives.length}/{objectives.length} complétés
          {daily.xp_bonus_claimed && ' · Bonus réclamé ✓'}
        </p>
      </div>

      {/* Progress ring */}
      <div className="card p-6 mb-6 flex items-center gap-6">
        <div className="relative w-24 h-24 shrink-0">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.9155" fill="none" stroke="currentColor"
              className="text-gray-100 dark:text-gray-800" strokeWidth="3" />
            <circle cx="18" cy="18" r="15.9155" fill="none" stroke="currentColor"
              className="text-blue-600 transition-all duration-700" strokeWidth="3"
              strokeDasharray={`${(completedObjectives.length / objectives.length) * 100} 100`}
              strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              {Math.round((completedObjectives.length / objectives.length) * 100)}%
            </span>
          </div>
        </div>
        <div>
          <p className="font-bold text-gray-900 dark:text-white text-lg">
            {allDone ? 'Bravo, objectifs accomplis !' : `Plus que ${objectives.length - completedObjectives.length} objectif${objectives.length - completedObjectives.length > 1 ? 's' : ''} !`}
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Bonus total : <span className="text-yellow-600 font-bold">+{totalXpBonus} XP</span>
          </p>
          {allDone && !daily.xp_bonus_claimed && (
            <button onClick={claimBonus} disabled={claiming}
              className="btn-primary mt-3 text-sm py-2 px-4 flex items-center gap-2">
              <Zap size={14} />
              {claiming ? 'Réclamation...' : `Réclamer +${totalXpBonus} XP`}
            </button>
          )}
          {daily.xp_bonus_claimed && (
            <div className="mt-3 flex items-center gap-2 text-green-600 text-sm font-medium">
              <CheckCircle2 size={16} /> Bonus réclamé
            </div>
          )}
        </div>
      </div>

      {/* Objective list */}
      <div className="space-y-3">
        {objectives.map(obj => {
          const current = objectiveProgress(obj, progress)
          const done = current >= obj.target
          const pct = Math.round((current / obj.target) * 100)

          return (
            <div key={obj.id} className={`card p-4 transition-all ${done ? 'border-green-200 dark:border-green-800' : ''}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${done ? 'bg-green-100 dark:bg-green-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                  {done ? <CheckCircle2 size={20} className="text-green-600" /> : typeIcon(obj.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className={`font-semibold text-sm ${done ? 'text-green-700 dark:text-green-400 line-through' : 'text-gray-900 dark:text-white'}`}>
                      {obj.label}
                    </p>
                    <span className="badge bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 shrink-0">
                      +{obj.xp} XP
                    </span>
                  </div>
                  {obj.target > 1 && (
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                        <span>{current}/{obj.target}</span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${done ? 'bg-green-500' : 'bg-blue-500'}`}
                          style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link href="/subjects" className="btn-secondary text-sm text-center py-2.5 flex items-center justify-center gap-2">
          <BookOpen size={16} /> Étudier
        </Link>
        <Link href="/subjects" className="btn-primary text-sm text-center py-2.5 flex items-center justify-center gap-2">
          <Trophy size={16} /> Faire un quiz
        </Link>
      </div>
    </div>
  )
}
