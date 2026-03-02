import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatXP(xp: number): string {
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}k`
  return xp.toString()
}

export function getXPLevel(xp: number): { level: number; title: string; nextLevelXP: number; progress: number } {
  const levels = [
    { xp: 0, title: 'Debutant' },
    { xp: 100, title: 'Apprenti' },
    { xp: 300, title: 'Eleve' },
    { xp: 600, title: 'Studieux' },
    { xp: 1000, title: 'Avance' },
    { xp: 1500, title: 'Expert' },
    { xp: 2500, title: 'Maitre' },
    { xp: 5000, title: 'Elite' },
  ]

  let currentLevel = 0
  for (let i = 0; i < levels.length; i++) {
    if (xp >= levels[i].xp) currentLevel = i
  }

  const current = levels[currentLevel]
  const next = levels[Math.min(currentLevel + 1, levels.length - 1)]
  const progress = currentLevel === levels.length - 1 ? 100 :
    Math.round(((xp - current.xp) / (next.xp - current.xp)) * 100)

  return {
    level: currentLevel + 1,
    title: current.title,
    nextLevelXP: next.xp,
    progress,
  }
}

export function getStreakEmoji(streak: number): string {
  if (streak >= 30) return '⚡'
  if (streak >= 14) return '🔥'
  if (streak >= 7) return '✨'
  if (streak >= 3) return '🌟'
  return '📚'
}

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-600'
  if (score >= 60) return 'text-yellow-600'
  return 'text-red-600'
}

export function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-green-100 text-green-700'
  if (score >= 60) return 'bg-yellow-100 text-yellow-700'
  return 'bg-red-100 text-red-700'
}

export function subjectColor(color: string) {
  const map: Record<string, { bg: string; text: string; border: string }> = {
    blue: { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-200' },
    green: { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-200' },
    purple: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-200' },
    orange: { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-200' },
    red: { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-200' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-200' },
    teal: { bg: 'bg-teal-100', text: 'text-teal-700', border: 'border-teal-200' },
    pink: { bg: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-200' },
  }
  return map[color] ?? map.blue
}
