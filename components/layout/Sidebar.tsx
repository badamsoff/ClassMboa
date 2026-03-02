'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'
import {
  LayoutDashboard, BookOpen, Trophy, BarChart2,
  Settings, Shield, BookMarked, Search, ClipboardList,
  Target, Bookmark, Sparkles, GraduationCap
} from 'lucide-react'
import Image from 'next/image'

const navGroups = [
  {
    label: 'Principal',
    items: [
      { href: '/dashboard',  label: 'Tableau de bord', icon: LayoutDashboard },
      { href: '/subjects',   label: 'Matières',         icon: BookOpen },
      { href: '/textbooks',  label: 'Manuels',          icon: BookMarked },
    ],
  },
  {
    label: 'Apprentissage',
    items: [
      { href: '/exam',        label: 'Mode Examen',     icon: ClipboardList },
      { href: '/objectives',  label: 'Objectifs',       icon: Target },
      { href: '/favorites',   label: 'Favoris',         icon: Bookmark },
    ],
  },
  {
    label: 'Communauté',
    items: [
      { href: '/leaderboard', label: 'Classement',      icon: Trophy },
      { href: '/stats',       label: 'Statistiques',    icon: BarChart2 },
      { href: '/search',      label: 'Recherche',       icon: Search },
    ],
  },
]

function getXPLevel(xp: number) {
  const levels = [0,100,300,600,1000,1500,2200,3000,4000,5500,7500,10000]
  let level = 1
  for (let i = levels.length - 1; i >= 0; i--) {
    if (xp >= levels[i]) { level = i + 1; break }
  }
  const current = levels[Math.min(level - 1, levels.length - 1)]
  const next    = levels[Math.min(level, levels.length - 1)]
  const progress = next > current ? Math.round(((xp - current) / (next - current)) * 100) : 100
  return { level, progress }
}

export default function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname()
  const { level, progress } = getXPLevel(profile.xp_points)

  function isActive(href: string) {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  return (
    <aside
      className="fixed left-0 top-0 bottom-0 w-64 flex flex-col z-40 overflow-y-auto overflow-x-hidden"
      style={{
        background: 'var(--sidebar-bg)',
        borderRight: '1px solid var(--border)',
      }}
    >
      {/* subtle top gradient accent */}
      <div className="absolute top-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, var(--brand-500), transparent)', opacity: 0.6 }} />

      {/* ── Logo ── */}
      <div className="h-[65px] px-5 flex items-center gap-3 shrink-0"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 relative overflow-hidden"
          style={{ background: 'linear-gradient(135deg, #3b6ef5 0%, #1d3fcc 100%)', boxShadow: '0 4px 14px rgba(59,110,245,0.5)' }}
        >
          <GraduationCap size={18} className="text-white relative z-10" />
          <div className="absolute inset-0 shine" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm tracking-tight" style={{ color: 'var(--text-primary)' }}>ClassMboa</p>
          <p className="text-[10px] font-semibold" style={{ color: 'var(--text-muted)' }}>Portail Étudiant</p>
        </div>
        <Sparkles size={13} className="text-brand-400 animate-pulse-slow shrink-0" />
      </div>

      {/* ── Profile Card ── */}
      <Link href="/profile"
        className="mx-3 mt-4 p-3.5 rounded-2xl block shrink-0 group relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(59,110,245,0.09) 0%, rgba(139,92,246,0.09) 100%)',
          border: '1px solid rgba(59,110,245,0.18)',
          transition: 'transform 0.2s cubic-bezier(0.16,1,0.3,1), box-shadow 0.2s ease',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1.025)'
          ;(e.currentTarget as HTMLAnchorElement).style.boxShadow = '0 8px 24px rgba(59,110,245,0.18)'
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLAnchorElement).style.transform = 'scale(1)'
          ;(e.currentTarget as HTMLAnchorElement).style.boxShadow = 'none'
        }}
      >
        {/* shine overlay */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-500"
          style={{ background: 'linear-gradient(105deg, transparent 35%, rgba(255,255,255,0.06) 50%, transparent 65%)' }} />

        <div className="flex items-center gap-3 mb-3">
          <div className="relative shrink-0">
            {/* ring glow */}
            <div className="absolute inset-0 rounded-full"
              style={{ boxShadow: '0 0 0 2px rgba(59,110,245,0.3)', borderRadius: '50%' }} />
            <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center text-white font-black text-sm"
              style={{ background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)' }}
            >
              {profile.avatar_url ? (
                <Image src={profile.avatar_url} alt="avatar" width={40} height={40} className="w-full h-full object-cover" />
              ) : (
                profile.full_name.charAt(0).toUpperCase()
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2"
              style={{ borderColor: 'var(--sidebar-bg)' }} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>
              {profile.full_name}
            </p>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md"
                style={{ background: 'rgba(59,110,245,0.15)', color: 'var(--brand-500)' }}>
                Niv. {level}
              </span>
              <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {profile.xp_points.toLocaleString()} XP
              </span>
            </div>
          </div>
        </div>

        {/* XP bar */}
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(59,110,245,0.1)' }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #5a93f8, #8b5cf6)',
              boxShadow: '0 0 10px rgba(91,147,248,0.6)',
              transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
            }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[9px] font-semibold" style={{ color: 'var(--text-muted)' }}>Progression</span>
          <span className="text-[9px] font-black" style={{ color: 'var(--brand-400)' }}>{progress}%</span>
        </div>
      </Link>

      {/* ── Navigation ── */}
      <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
        {navGroups.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-[9px] font-black uppercase tracking-[0.12em]"
              style={{ color: 'var(--text-muted)' }}
            >
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map(({ href, label, icon: Icon }) => {
                const active = isActive(href)
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold group',
                      'transition-all duration-200',
                      active
                        ? 'text-white'
                        : 'hover:translate-x-[2px]'
                    )}
                    style={active ? {
                      background: 'linear-gradient(135deg, #3b6ef5 0%, #1d3fcc 100%)',
                      boxShadow: '0 4px 18px -2px rgba(59,110,245,0.5), inset 0 1px 0 rgba(255,255,255,0.15)',
                      color: '#fff',
                    } : {
                      color: 'var(--text-tertiary)',
                    }}
                    onMouseEnter={e => {
                      if (!active) {
                        (e.currentTarget as HTMLAnchorElement).style.background = 'var(--surface-3)'
                        ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)'
                      }
                    }}
                    onMouseLeave={e => {
                      if (!active) {
                        (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'
                        ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-tertiary)'
                      }
                    }}
                  >
                    {/* icon wrapper */}
                    <span className={cn(
                      'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-all duration-200',
                      active ? 'bg-white/20' : 'bg-transparent group-hover:bg-white/5'
                    )}>
                      <Icon size={15} />
                    </span>
                    <span className="flex-1 text-[13px]">{label}</span>
                    {active && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white/80 shrink-0 animate-pulse-slow" />
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        ))}

        {/* Admin */}
        {profile.role === 'admin' && (
          <div>
            <p className="px-3 mb-2 text-[9px] font-black uppercase tracking-[0.12em]"
              style={{ color: 'var(--text-muted)' }}>
              Admin
            </p>
            <Link
              href="/admin"
              className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
              style={pathname.startsWith('/admin') ? {
                background: 'linear-gradient(135deg, #f97316, #ea580c)',
                color: '#fff',
                boxShadow: '0 4px 18px -2px rgba(249,115,22,0.5)',
              } : {
                color: 'var(--text-tertiary)',
              }}
              onMouseEnter={e => {
                if (!pathname.startsWith('/admin')) {
                  (e.currentTarget as HTMLAnchorElement).style.background = 'var(--surface-3)'
                  ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)'
                }
              }}
              onMouseLeave={e => {
                if (!pathname.startsWith('/admin')) {
                  (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'
                  ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-tertiary)'
                }
              }}
            >
              <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
                <Shield size={15} />
              </span>
              Administration
            </Link>
          </div>
        )}
      </nav>

      {/* ── Bottom: Settings ── */}
      <div className="p-3 shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
        <Link
          href="/settings"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200"
          style={pathname === '/settings' ? {
            background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)',
            color: '#fff',
            boxShadow: '0 4px 18px -2px rgba(59,110,245,0.45)',
          } : {
            color: 'var(--text-tertiary)',
          }}
          onMouseEnter={e => {
            if (pathname !== '/settings') {
              (e.currentTarget as HTMLAnchorElement).style.background = 'var(--surface-3)'
              ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)'
            }
          }}
          onMouseLeave={e => {
            if (pathname !== '/settings') {
              (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'
              ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-tertiary)'
            }
          }}
        >
          <span className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0">
            <Settings size={15} />
          </span>
          <span className="text-[13px]">Paramètres</span>
        </Link>
      </div>

      {/* subtle bottom gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-px"
        style={{ background: 'linear-gradient(90deg, transparent, var(--brand-500), transparent)', opacity: 0.3 }} />
    </aside>
  )
}
