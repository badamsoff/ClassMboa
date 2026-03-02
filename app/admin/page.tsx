import { createClient } from '@/lib/supabase/server'
import { Users, BookOpen, ClipboardList, GraduationCap, TrendingUp, Activity, FileText, Layers } from 'lucide-react'
import AdminCreator from '@/components/admin/AdminCreator'
import Link from 'next/link'

async function StatCard({
  label, value, icon: Icon, color, href
}: {
  label: string; value: number | string; icon: React.ElementType; color: string; href?: string
}) {
  const card = (
    <div className="rounded-2xl p-5 flex items-center gap-4 transition-all duration-200 hover:scale-[1.02]"
      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
      <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: color + '18', border: `1px solid ${color}30` }}>
        <Icon size={20} style={{ color }} />
      </div>
      <div>
        <p className="text-2xl font-black text-white">{value}</p>
        <p className="text-xs font-medium" style={{ color: 'rgba(241,245,249,0.45)' }}>{label}</p>
      </div>
    </div>
  )
  return href ? <Link href={href}>{card}</Link> : card
}

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [
    { count: usersCount },
    { count: classesCount },
    { count: seriesCount },
    { count: subjectsCount },
    { count: chaptersCount },
    { count: lessonsCount },
    { count: quizzesCount },
    { count: attemptsCount },
    { data: recentUsers },
    { data: recentAttempts },
  ] = await Promise.all([
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('classes').select('*', { count: 'exact', head: true }),
    supabase.from('series').select('*', { count: 'exact', head: true }),
    supabase.from('subjects').select('*', { count: 'exact', head: true }),
    supabase.from('chapters').select('*', { count: 'exact', head: true }),
    supabase.from('lessons').select('*', { count: 'exact', head: true }),
    supabase.from('quizzes').select('*', { count: 'exact', head: true }),
    supabase.from('quiz_attempts').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('full_name, created_at, xp_points').order('created_at', { ascending: false }).limit(5),
    supabase.from('quiz_attempts').select('score, passed, profiles(full_name), quizzes(title)').order('created_at', { ascending: false }).limit(5),
  ])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Vue d&apos;ensemble</h1>
          <p className="text-sm mt-0.5" style={{ color: 'rgba(241,245,249,0.4)' }}>Tableau de bord administration ClassMboa</p>
        </div>
        <AdminCreator />
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Utilisateurs" value={usersCount ?? 0} icon={Users} color="#3b82f6" href="/admin/users" />
        <StatCard label="Quiz" value={quizzesCount ?? 0} icon={ClipboardList} color="#f97316" href="/admin/quizzes" />
        <StatCard label="Matières" value={subjectsCount ?? 0} icon={BookOpen} color="#8b5cf6" href="/admin/subjects" />
        <StatCard label="Classes" value={classesCount ?? 0} icon={GraduationCap} color="#10b981" href="/admin/classes" />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Séries" value={seriesCount ?? 0} icon={Layers} color="#6366f1" href="/admin/classes" />
        <StatCard label="Chapitres" value={chaptersCount ?? 0} icon={FileText} color="#f59e0b" />
        <StatCard label="Leçons" value={lessonsCount ?? 0} icon={Activity} color="#ec4899" />
        <StatCard label="Tentatives quiz" value={attemptsCount ?? 0} icon={TrendingUp} color="#14b8a6" />
      </div>

      {/* Bottom tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent users */}
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">Derniers inscrits</h2>
            <Link href="/admin/users" className="text-xs font-semibold" style={{ color: 'rgba(249,115,22,0.8)' }}>Voir tout →</Link>
          </div>
          <div className="space-y-2">
            {(recentUsers ?? []).length === 0 ? (
              <p className="text-xs text-center py-4" style={{ color: 'rgba(241,245,249,0.3)' }}>Aucun utilisateur</p>
            ) : (recentUsers ?? []).map((u: any, i: number) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <div className="w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black text-blue-400"
                  style={{ background: 'rgba(59,130,246,0.15)' }}>
                  {u.full_name?.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white/80 truncate">{u.full_name}</p>
                </div>
                <span className="text-xs font-bold" style={{ color: 'rgba(249,115,22,0.7)' }}>{u.xp_points} XP</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent quiz attempts */}
        <div className="rounded-2xl p-5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-white">Dernières tentatives</h2>
            <Link href="/admin/quizzes" className="text-xs font-semibold" style={{ color: 'rgba(249,115,22,0.8)' }}>Voir quiz →</Link>
          </div>
          <div className="space-y-2">
            {(recentAttempts ?? []).length === 0 ? (
              <p className="text-xs text-center py-4" style={{ color: 'rgba(241,245,249,0.3)' }}>Aucune tentative</p>
            ) : (recentAttempts ?? []).map((a: any, i: number) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b last:border-0" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shrink-0 ${a.passed ? 'text-green-400' : 'text-red-400'}`}
                  style={{ background: a.passed ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)' }}>
                  {a.score}%
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white/70 truncate">{a.quizzes?.title ?? 'Quiz'}</p>
                  <p className="text-xs truncate" style={{ color: 'rgba(241,245,249,0.35)' }}>{a.profiles?.full_name}</p>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-lg ${a.passed ? 'text-green-400' : 'text-red-400'}`}
                  style={{ background: a.passed ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)' }}>
                  {a.passed ? 'Réussi' : 'Échoué'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
