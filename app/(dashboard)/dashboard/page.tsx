import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getXPLevel, formatXP, getScoreBg } from '@/lib/utils'
import Link from 'next/link'
import {
  BookOpen, Zap, Target, TrendingUp, Award, Flame,
  ChevronRight, Clock, ArrowRight, Sparkles, Trophy
} from 'lucide-react'

function getWeekDays() {
  const days = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(d.getDate() - i)
    days.push(d.toISOString().split('T')[0])
  }
  return days
}

const DAY_LABELS = ['D','L','M','M','J','V','S']

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const weekDays  = getWeekDays()
  const weekStart = weekDays[0]

  const [
    { data: profile },
    { data: recentProgress },
    { data: recentAttempts },
    { data: badges },
    { data: topStudents },
    { data: weekActivity },
    { data: todayObjectives },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('student_progress').select('*, chapters(title, subjects(name, icon, color))')
      .eq('user_id', user.id).order('last_accessed', { ascending: false }).limit(4),
    supabase.from('quiz_attempts').select('*, quizzes(title)')
      .eq('user_id', user.id).order('completed_at', { ascending: false }).limit(5),
    supabase.from('user_badges').select('*, badges(*)')
      .eq('user_id', user.id).order('earned_at', { ascending: false }).limit(6),
    supabase.from('profiles').select('id, full_name, xp_points')
      .order('xp_points', { ascending: false }).limit(5),
    supabase.from('lesson_completions').select('completed_at')
      .eq('user_id', user.id).gte('completed_at', `${weekStart}T00:00:00.000Z`),
    supabase.from('daily_objectives').select('objectives, xp_bonus_claimed')
      .eq('user_id', user.id).eq('date', new Date().toISOString().split('T')[0]).maybeSingle(),
  ])

  if (!profile) redirect('/login')

  const { level, title, nextLevelXP, progress } = getXPLevel(profile.xp_points)
  const userRank = (topStudents ?? []).findIndex((s: { id: string }) => s.id === user.id) + 1

  const activeDays = new Set(
    (weekActivity ?? []).map((a: { completed_at: string }) => a.completed_at.split('T')[0])
  )

  const todayObjs = (todayObjectives?.objectives as Array<{ completed: boolean }> | null) ?? []
  const objDone   = todayObjs.filter(o => o.completed).length
  const objTotal  = todayObjs.length

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 animate-fade-in">

      {/* ══ HERO BANNER ══ */}
      <div className="relative overflow-hidden rounded-3xl text-white"
        style={{
          background: 'linear-gradient(135deg, #0c1535 0%, #1e3183 30%, #1d3fcc 60%, #2550ea 80%, #3b6ef5 100%)',
          boxShadow: '0 20px 60px rgba(37,80,234,0.35)',
        }}
      >
        {/* Decorative orbs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.07) 0%, transparent 70%)', transform: 'translate(30%,-30%)' }} />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.12) 0%, transparent 70%)', transform: 'translateY(50%)' }} />
        <div className="absolute top-1/2 left-0 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', transform: 'translate(-50%,-50%)' }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.06]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />

        <div className="relative p-7 md:p-8">
          <div className="flex items-start justify-between gap-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
                  style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
                  <Sparkles size={11} className="text-yellow-300" />
                  <span className="text-blue-100">Bonjour !</span>
                </div>
              </div>
              <h1 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">
                {profile.full_name}
              </h1>
              <p className="text-blue-200 text-sm mt-1 font-semibold">
                {profile.class_level}{profile.series ? ` · Série ${profile.series}` : ''}
              </p>

              {/* XP Progress */}
              <div className="mt-5 max-w-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-white/90">Niveau {level} · {title}</span>
                  <span className="text-xs font-bold text-blue-200">{formatXP(profile.xp_points)} / {formatXP(nextLevelXP)} XP</span>
                </div>
                <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.12)' }}>
                  <div
                    className="h-full rounded-full relative overflow-hidden"
                    style={{
                      width: `${progress}%`,
                      background: 'linear-gradient(90deg, #fbbf24, #f97316)',
                      boxShadow: '0 0 16px rgba(251,191,36,0.7)',
                      transition: 'width 1.2s cubic-bezier(0.16,1,0.3,1)',
                    }}
                  >
                    <div className="absolute inset-0 animate-shimmer"
                      style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)', backgroundSize: '200% 100%' }} />
                  </div>
                </div>
                <p className="text-[11px] text-blue-300 mt-1.5 font-semibold">
                  {progress}% vers le niveau {level + 1}
                </p>
              </div>
            </div>

            {/* Streak pill */}
            <div className="shrink-0 flex flex-col items-center gap-1 rounded-2xl px-5 py-4 relative overflow-hidden"
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)',
                backdropFilter: 'blur(12px)',
              }}
            >
              <span className="text-4xl font-black">{profile.streak_days}</span>
              <span className="text-orange-300 text-xs font-black tracking-wider">JOURS 🔥</span>
              <span className="text-[10px] text-blue-300 font-semibold mt-0.5">Streak actif</span>
            </div>
          </div>
        </div>
      </div>

      {/* ══ STAT CARDS ══ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'XP Total',    value: formatXP(profile.xp_points), icon: Zap,       iconBg: 'rgba(245,158,11,0.12)',   iconColor: '#f59e0b', accentColor: '#f59e0b', href: '/stats',       delay: '0ms' },
          { label: 'Niveau',      value: `${level}`,                  icon: TrendingUp, iconBg: 'rgba(59,110,245,0.12)',   iconColor: '#3b6ef5', accentColor: '#3b6ef5', href: '/stats',       delay: '60ms' },
          { label: 'Badges',      value: `${badges?.length ?? 0}`,    icon: Award,      iconBg: 'rgba(139,92,246,0.12)',   iconColor: '#8b5cf6', accentColor: '#8b5cf6', href: '/stats',       delay: '120ms' },
          { label: 'Classement',  value: userRank > 0 ? `#${userRank}` : '—', icon: Trophy, iconBg: 'rgba(16,185,129,0.12)', iconColor: '#10b981', accentColor: '#10b981', href: '/leaderboard', delay: '180ms' },
        ].map(({ label, value, icon: Icon, iconBg, iconColor, accentColor, href, delay }) => (
          <Link key={label} href={href}
            className="card group relative overflow-hidden p-5 flex items-center gap-4 animate-fade-up hover:-translate-y-1 transition-transform duration-200"
            style={{ animationDelay: delay }}
          >
            <div className="absolute left-0 top-4 bottom-4 w-1 rounded-full" style={{ background: accentColor, opacity: 0.5 }} />
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-110"
              style={{ background: iconBg }}>
              <Icon size={22} style={{ color: iconColor }} />
            </div>
            <div className="min-w-0">
              <p className="text-2xl font-black leading-tight" style={{ color: 'var(--text-primary)' }}>{value}</p>
              <p className="text-xs font-semibold mt-0.5" style={{ color: 'var(--text-muted)' }}>{label}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* ══ STREAK + OBJECTIVES ══ */}
      <div className="grid md:grid-cols-2 gap-5">

        {/* Weekly Streak Heatmap */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-sm flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(249,115,22,0.12)' }}>
                <Flame size={15} className="text-orange-500" />
              </div>
              Activité de la semaine
            </h2>
            <span className="text-xs font-black px-3 py-1.5 rounded-full"
              style={{ background: 'rgba(249,115,22,0.1)', color: '#f97316' }}>
              {profile.streak_days} 🔥 jours
            </span>
          </div>

          <div className="flex items-end gap-2">
            {weekDays.map((day) => {
              const active  = activeDays.has(day)
              const isToday = day === new Date().toISOString().split('T')[0]
              const dow     = new Date(day + 'T12:00:00').getDay()
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full rounded-xl flex items-center justify-center text-sm font-black transition-all duration-300"
                    style={{
                      aspectRatio: '1',
                      background: active
                        ? 'linear-gradient(135deg, #fb923c, #f97316)'
                        : isToday ? 'rgba(249,115,22,0.08)' : 'var(--surface-3)',
                      color: active ? '#fff' : isToday ? '#f97316' : 'var(--text-muted)',
                      boxShadow: active ? '0 6px 20px rgba(249,115,22,0.45)' : 'none',
                      border: isToday && !active ? '2px dashed rgba(249,115,22,0.5)' : '2px solid transparent',
                      transform: active ? 'scale(1.05)' : 'scale(1)',
                    }}
                  >
                    {active ? '🔥' : isToday ? '·' : ''}
                  </div>
                  <span className="text-[10px] font-black" style={{ color: isToday ? '#f97316' : 'var(--text-muted)' }}>
                    {DAY_LABELS[dow]}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="mt-4 pt-4 flex items-center justify-between" style={{ borderTop: '1px solid var(--border-light)' }}>
            <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              {activeDays.size}/7 jours actifs
            </p>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-sm" style={{ background: 'linear-gradient(135deg, #fb923c, #f97316)' }} />
              <span className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>Actif</span>
            </div>
          </div>
        </div>

        {/* Daily Objectives */}
        <Link href="/objectives"
          className="card p-6 block group hover:-translate-y-0.5 transition-transform duration-200">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-sm flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(59,110,245,0.1)' }}>
                <Target size={15} style={{ color: 'var(--brand-500)' }} />
              </div>
              Objectifs du jour
            </h2>
            <ChevronRight size={15} className="transition-transform duration-200 group-hover:translate-x-1"
              style={{ color: 'var(--text-muted)' }} />
          </div>

          {objTotal === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-3">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl" style={{ background: 'var(--surface-3)' }}>🎯</div>
              <p className="text-sm font-semibold text-center" style={{ color: 'var(--text-muted)' }}>
                Définis tes objectifs du jour
              </p>
              <div className="flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full"
                style={{ background: 'rgba(59,110,245,0.1)', color: 'var(--brand-500)' }}>
                <ArrowRight size={12} /> Commencer
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-5 mb-5">
                <div className="relative w-20 h-20 shrink-0">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 44 44">
                    <circle cx="22" cy="22" r="18" fill="none" stroke="var(--surface-3)" strokeWidth="4" />
                    <circle cx="22" cy="22" r="18" fill="none"
                      stroke={objDone === objTotal ? '#10b981' : '#3b6ef5'}
                      strokeWidth="4"
                      strokeDasharray={`${(objDone / objTotal) * 113.1} 113.1`}
                      strokeLinecap="round"
                      style={{
                        transition: 'stroke-dasharray 0.8s cubic-bezier(0.16,1,0.3,1)',
                        filter: `drop-shadow(0 0 6px ${objDone === objTotal ? 'rgba(16,185,129,0.5)' : 'rgba(59,110,245,0.5)'})`,
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-black" style={{ color: 'var(--text-primary)' }}>{objDone}</span>
                    <span className="text-[9px] font-bold" style={{ color: 'var(--text-muted)' }}>/{objTotal}</span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-black text-sm" style={{ color: 'var(--text-primary)' }}>
                    {objDone === objTotal ? 'Tous complétés ! 🎉' : `${objTotal - objDone} restant${objTotal - objDone > 1 ? 's' : ''}`}
                  </p>
                  <p className="text-xs mt-1 font-semibold"
                    style={{ color: todayObjectives?.xp_bonus_claimed ? '#10b981' : 'var(--brand-500)' }}>
                    {todayObjectives?.xp_bonus_claimed ? '✓ Bonus XP réclamé' : '⚡ Bonus XP disponible'}
                  </p>
                </div>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-3)' }}>
                <div className="h-full rounded-full"
                  style={{
                    width: `${(objDone / objTotal) * 100}%`,
                    background: objDone === objTotal ? 'linear-gradient(90deg, #34d399, #10b981)' : 'linear-gradient(90deg, #5a93f8, #3b6ef5)',
                    boxShadow: `0 0 10px ${objDone === objTotal ? 'rgba(16,185,129,0.4)' : 'rgba(59,110,245,0.4)'}`,
                    transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
                  }}
                />
              </div>
            </>
          )}
        </Link>
      </div>

      {/* ══ RECENT PROGRESS + RIGHT COLUMN ══ */}
      <div className="grid md:grid-cols-3 gap-5">

        {/* Recent progress */}
        <div className="md:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-black text-sm flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(59,110,245,0.1)' }}>
                <BookOpen size={15} style={{ color: 'var(--brand-500)' }} />
              </div>
              Progression récente
            </h2>
            <Link href="/subjects"
              className="text-xs font-bold px-3 py-1.5 rounded-full transition-all duration-200 hover:scale-105"
              style={{ background: 'rgba(59,110,245,0.1)', color: 'var(--brand-500)' }}>
              Voir tout →
            </Link>
          </div>

          {!recentProgress || recentProgress.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl" style={{ background: 'var(--surface-3)' }}>📚</div>
              <p className="text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>Aucune activité récente</p>
              <Link href="/subjects" className="btn-primary text-xs px-4 py-2">Explorer les matières</Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {(recentProgress as Array<{
                id: string
                lessons_completed: number
                total_lessons: number
                completion_percent: number
                chapters: { title: string; subjects: { name: string; icon: string | null; color: string } | null } | null
              }>).map((sp, i) => {
                const pct = sp.completion_percent ?? 0
                return (
                  <div key={sp.id}
                    className="flex items-center gap-4 p-4 rounded-2xl transition-all duration-200 cursor-pointer animate-fade-up hover:translate-x-0.5"
                    style={{
                      background: 'var(--surface-2)',
                      border: '1px solid var(--border-light)',
                      animationDelay: `${i * 60}ms`,
                    }}
                  >
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl shrink-0"
                      style={{ background: 'var(--surface)', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                      {sp.chapters?.subjects?.icon ?? '📚'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                        {sp.chapters?.title}
                      </p>
                      <p className="text-xs font-medium truncate mb-2" style={{ color: 'var(--text-muted)' }}>
                        {sp.chapters?.subjects?.name}
                      </p>
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-4)' }}>
                          <div className="h-full rounded-full"
                            style={{
                              width: `${pct}%`,
                              background: pct === 100 ? 'linear-gradient(90deg, #34d399, #10b981)' : 'linear-gradient(90deg, #5a93f8, #2550ea)',
                              boxShadow: pct === 100 ? '0 0 8px rgba(16,185,129,0.4)' : '0 0 8px rgba(59,110,245,0.3)',
                              transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
                            }}
                          />
                        </div>
                        <span className="text-[11px] font-black shrink-0" style={{ color: pct === 100 ? '#10b981' : 'var(--brand-500)' }}>
                          {pct}%
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">

          {/* Badges */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-black text-sm flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(139,92,246,0.1)' }}>
                  <Award size={15} style={{ color: '#8b5cf6' }} />
                </div>
                Badges
              </h2>
              <Link href="/stats" className="text-xs font-bold px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }}>
                Voir tout
              </Link>
            </div>
            {!badges || badges.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 gap-2">
                <span className="text-3xl">🏅</span>
                <p className="text-xs font-semibold text-center" style={{ color: 'var(--text-muted)' }}>Aucun badge encore</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {(badges as Array<{ id: string; badges: { icon: string; name: string } | null }>).map((ub, i) => (
                  <div key={ub.id} title={ub.badges?.name ?? ''}
                    className="aspect-square rounded-xl flex items-center justify-center text-2xl cursor-default animate-pop hover:scale-110 transition-transform duration-200"
                    style={{
                      background: 'rgba(245,158,11,0.07)',
                      border: '1px solid rgba(245,158,11,0.12)',
                      animationDelay: `${i * 40}ms`,
                    }}
                  >
                    {ub.badges?.icon}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Quizzes */}
          <div className="card p-5">
            <h2 className="font-black text-sm flex items-center gap-2 mb-4" style={{ color: 'var(--text-primary)' }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(16,185,129,0.1)' }}>
                <Clock size={15} style={{ color: '#10b981' }} />
              </div>
              Quiz récents
            </h2>
            {!recentAttempts || recentAttempts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-6 gap-2">
                <span className="text-3xl">📝</span>
                <p className="text-xs font-semibold text-center" style={{ color: 'var(--text-muted)' }}>Aucun quiz passé</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {(recentAttempts as Array<{
                  id: string; score: number; max_score: number; quizzes: { title: string } | null
                }>).map((a) => {
                  const pct = a.max_score > 0 ? Math.round((a.score / a.max_score) * 100) : 0
                  return (
                    <div key={a.id}
                      className="flex items-center justify-between gap-2 py-2.5 px-1"
                      style={{ borderBottom: '1px solid var(--border-light)' }}
                    >
                      <p className="text-xs font-semibold truncate flex-1" style={{ color: 'var(--text-secondary)' }}>
                        {a.quizzes?.title}
                      </p>
                      <span className={`badge shrink-0 px-2.5 py-1 text-xs font-black rounded-lg ${getScoreBg(pct)}`}>
                        {pct}%
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ══ QUICK LINKS ══ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: '/exam',       label: 'Mode Examen', icon: '📋', bg: 'linear-gradient(135deg, #fee2e2 0%, #fca5a5 100%)',                                     text: '#dc2626', shadow: 'rgba(220,38,38,0.2)' },
          { href: '/objectives', label: 'Objectifs',   icon: '🎯', bg: 'linear-gradient(135deg, rgba(59,110,245,0.08) 0%, rgba(29,63,204,0.14) 100%)',           text: 'var(--brand-500)', shadow: 'rgba(59,110,245,0.2)' },
          { href: '/favorites',  label: 'Favoris',     icon: '⭐', bg: 'linear-gradient(135deg, #fef9c3 0%, #fde68a 100%)',                                     text: '#ca8a04', shadow: 'rgba(202,138,4,0.2)' },
          { href: '/textbooks',  label: 'Manuels',     icon: '📚', bg: 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, rgba(109,40,217,0.14) 100%)',          text: '#7c3aed', shadow: 'rgba(139,92,246,0.2)' },
        ].map(({ href, label, icon, bg, shadow, text }) => (
          <Link key={href} href={href}
            className="relative overflow-hidden p-4 rounded-2xl flex items-center gap-3 shine hover:-translate-y-1 transition-transform duration-200"
            style={{
              background: bg,
              border: '1px solid transparent',
              boxShadow: `0 4px 16px ${shadow}`,
            }}
          >
            <span className="text-2xl">{icon}</span>
            <span className="font-black text-sm" style={{ color: text }}>{label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}
