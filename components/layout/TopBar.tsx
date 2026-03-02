'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'
import { Search, LogOut, Settings, ChevronDown, User, X, Zap, Sparkles } from 'lucide-react'
import Image from 'next/image'
import NotificationBell from './NotificationBell'
import ThemeToggle from './ThemeToggle'
import { useState, useRef, useEffect } from 'react'

const PAGE_TITLES: Record<string, { title: string; emoji: string }> = {
  '/dashboard':   { title: 'Tableau de bord',       emoji: '🏠' },
  '/subjects':    { title: 'Matières',               emoji: '📚' },
  '/textbooks':   { title: 'Manuels scolaires',      emoji: '📖' },
  '/exam':        { title: 'Mode Examen BAC',        emoji: '📋' },
  '/objectives':  { title: 'Objectifs du jour',      emoji: '🎯' },
  '/favorites':   { title: 'Mes favoris',            emoji: '⭐' },
  '/leaderboard': { title: 'Classement',             emoji: '🏆' },
  '/stats':       { title: 'Statistiques',           emoji: '📊' },
  '/search':      { title: 'Recherche',              emoji: '🔍' },
  '/settings':    { title: 'Paramètres',             emoji: '⚙️' },
  '/profile':     { title: 'Mon profil',             emoji: '👤' },
  '/admin':       { title: 'Administration',         emoji: '🛡️' },
  '/chapters':    { title: 'Chapitres',              emoji: '📑' },
  '/lessons':     { title: 'Leçon',                  emoji: '✏️' },
  '/flashcards':  { title: 'Fiches de révision',     emoji: '🃏' },
}

function getPageInfo(pathname: string) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  for (const [key, value] of Object.entries(PAGE_TITLES)) {
    if (key !== '/dashboard' && pathname.startsWith(key)) return value
  }
  return { title: 'ClassMboa', emoji: '✨' }
}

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

export default function TopBar({ profile }: { profile: Profile }) {
  const pathname = usePathname()
  const router   = useRouter()
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchOpen,  setSearchOpen]  = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const profileRef = useRef<HTMLDivElement>(null)
  const searchRef  = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const { level, progress } = getXPLevel(profile.xp_points)
  const { title: pageTitle, emoji: pageEmoji } = getPageInfo(pathname)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchOpen(false)
      setSearchQuery('')
    }
  }

  function openSearch() {
    setSearchOpen(true)
    setTimeout(() => searchInputRef.current?.focus(), 50)
  }

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false)
      if (searchRef.current  && !searchRef.current.contains(e.target as Node))  setSearchOpen(false)
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openSearch() }
      if (e.key === 'Escape') { setSearchOpen(false); setProfileOpen(false) }
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown', handleKey)
    }
  }, [])

  return (
    <header
      className="h-[65px] sticky top-0 z-30 shrink-0 flex items-center justify-between px-6"
      style={{
        background: 'var(--topbar-bg)',
        backdropFilter: 'blur(24px) saturate(1.8)',
        WebkitBackdropFilter: 'blur(24px) saturate(1.8)',
        borderBottom: '1px solid var(--border)',
        boxShadow: '0 1px 0 var(--border), 0 4px 24px rgba(0,0,0,0.04)',
      }}
    >
      {/* ── Left: Page title ── */}
      <div className="flex items-center gap-2.5">
        <span className="text-lg hidden sm:block">{pageEmoji}</span>
        <h1 className="text-base font-black tracking-tight" style={{ color: 'var(--text-primary)' }}>
          {pageTitle}
        </h1>
      </div>

      {/* ── Right: Actions ── */}
      <div className="flex items-center gap-1.5">

        {/* Search trigger */}
        <div ref={searchRef} className="relative">
          <button
            onClick={openSearch}
            className="group flex items-center gap-2 h-9 pl-3 pr-2.5 rounded-xl text-sm font-medium transition-all duration-200"
            style={{
              background: 'var(--surface-3)',
              color: 'var(--text-muted)',
              border: '1px solid var(--border)',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border-strong)'
              ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)'
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'
              ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'
            }}
            aria-label="Rechercher"
          >
            <Search size={14} />
            <span className="hidden lg:inline text-xs font-medium">Rechercher...</span>
            <kbd className="hidden lg:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold ml-1"
              style={{ background: 'var(--surface-4)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
              ⌘K
            </kbd>
          </button>

          {/* Search dropdown */}
          {searchOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-80 rounded-2xl overflow-hidden animate-scale-in"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                boxShadow: '0 20px 48px rgba(0,0,0,0.14), 0 4px 12px rgba(0,0,0,0.06)',
              }}
            >
              {/* top accent line */}
              <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #3b6ef5, #8b5cf6)' }} />
              <form onSubmit={handleSearchSubmit} className="p-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                    style={{ background: 'rgba(59,110,245,0.1)' }}>
                    <Search size={13} style={{ color: 'var(--brand-500)' }} />
                  </div>
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Leçons, chapitres, matières..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    className="flex-1 text-sm bg-transparent focus:outline-none font-medium"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  {searchQuery ? (
                    <button
                      type="submit"
                      className="text-xs font-bold px-3 py-1.5 rounded-lg text-white transition-all hover:opacity-90 active:scale-95"
                      style={{ background: 'linear-gradient(135deg, #3b6ef5, #1d3fcc)' }}
                    >
                      OK
                    </button>
                  ) : (
                    <button type="button" onClick={() => setSearchOpen(false)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-colors"
                      style={{ background: 'var(--surface-3)' }}
                      onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-4)'}
                      onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-3)'}
                    >
                      <X size={13} style={{ color: 'var(--text-muted)' }} />
                    </button>
                  )}
                </div>
              </form>
              <div className="px-3 pb-3 pt-0">
                <p className="text-[10px] font-semibold px-1" style={{ color: 'var(--text-muted)' }}>
                  Appuie sur <kbd className="px-1 py-0.5 rounded text-[9px] font-mono"
                    style={{ background: 'var(--surface-3)', border: '1px solid var(--border)' }}>Entrée</kbd> pour rechercher
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Notifications */}
        <div className="flex items-center justify-center w-9 h-9">
          <NotificationBell userId={profile.id} />
        </div>

        {/* Theme toggle */}
        <div className="hidden sm:flex items-center justify-center">
          <ThemeToggle />
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-5 mx-1" style={{ background: 'var(--border)' }} />

        {/* Profile button */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => setProfileOpen(o => !o)}
            className="flex items-center gap-2 h-9 pl-1.5 pr-2.5 rounded-xl transition-all duration-200"
            style={{
              background: profileOpen ? 'var(--surface-3)' : 'transparent',
              border: `1px solid ${profileOpen ? 'var(--border)' : 'transparent'}`,
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'var(--surface-3)'
              ;(e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)'
            }}
            onMouseLeave={e => {
              if (!profileOpen) {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
                ;(e.currentTarget as HTMLButtonElement).style.borderColor = 'transparent'
              }
            }}
          >
            <div className="relative">
              <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center text-white font-black text-xs shrink-0"
                style={{ background: 'linear-gradient(135deg, #3b6ef5, #8b5cf6)', boxShadow: '0 2px 8px rgba(59,110,245,0.4)' }}
              >
                {profile.avatar_url ? (
                  <Image src={profile.avatar_url} alt="avatar" width={28} height={28} className="w-full h-full object-cover" />
                ) : (
                  profile.full_name.charAt(0).toUpperCase()
                )}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2"
                style={{ borderColor: 'var(--topbar-bg)' }} />
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-bold leading-tight" style={{ color: 'var(--text-primary)' }}>
                {profile.full_name.split(' ')[0]}
              </p>
              <p className="text-[10px] leading-tight font-bold" style={{ color: 'var(--brand-500)' }}>
                Niv. {level}
              </p>
            </div>
            <ChevronDown
              size={12}
              className={`hidden md:block transition-transform duration-300 ${profileOpen ? 'rotate-180' : ''}`}
              style={{ color: 'var(--text-muted)' }}
            />
          </button>

          {/* Profile dropdown */}
          {profileOpen && (
            <div
              className="absolute right-0 top-full mt-2 w-64 rounded-2xl overflow-hidden animate-scale-in"
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                boxShadow: '0 24px 56px rgba(0,0,0,0.14), 0 8px 24px rgba(0,0,0,0.08)',
              }}
            >
              {/* top gradient */}
              <div className="h-0.5 w-full" style={{ background: 'linear-gradient(90deg, #3b6ef5, #8b5cf6, #ec4899)' }} />

              {/* Header */}
              <div className="px-4 pt-4 pb-3" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="relative shrink-0">
                    <div className="w-11 h-11 rounded-full overflow-hidden flex items-center justify-center text-white font-black text-sm"
                      style={{ background: 'linear-gradient(135deg, #3b6ef5, #8b5cf6)', boxShadow: '0 4px 14px rgba(59,110,245,0.4)' }}
                    >
                      {profile.avatar_url ? (
                        <Image src={profile.avatar_url} alt="avatar" width={44} height={44} className="w-full h-full object-cover" />
                      ) : (
                        profile.full_name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white dark:border-gray-900" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{profile.full_name}</p>
                    <p className="text-[11px] font-medium truncate" style={{ color: 'var(--text-muted)' }}>
                      {profile.class_level}{profile.series ? ` · Série ${profile.series}` : ''}
                    </p>
                  </div>
                </div>

                {/* XP + level badges */}
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(59,110,245,0.1)', color: 'var(--brand-500)' }}>
                    <Zap size={11} />
                    {profile.xp_points.toLocaleString()} XP
                  </div>
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
                    style={{ background: 'rgba(139,92,246,0.1)', color: '#8b5cf6' }}>
                    <Sparkles size={10} />
                    Niv. {level}
                  </div>
                </div>

                {/* mini XP bar */}
                <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--surface-3)' }}>
                  <div className="h-full rounded-full"
                    style={{
                      width: `${progress}%`,
                      background: 'linear-gradient(90deg, #3b6ef5, #8b5cf6)',
                      boxShadow: '0 0 8px rgba(59,110,245,0.4)',
                      transition: 'width 0.8s cubic-bezier(0.16,1,0.3,1)',
                    }}
                  />
                </div>
              </div>

              {/* Theme on mobile */}
              <div className="px-3 py-2 sm:hidden" style={{ borderBottom: '1px solid var(--border)' }}>
                <ThemeToggle />
              </div>

              {/* Links */}
              <div className="p-2">
                {[
                  { href: '/profile',  label: 'Mon profil',  icon: User },
                  { href: '/settings', label: 'Paramètres',  icon: Settings },
                ].map(({ href, label, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150"
                    style={{ color: 'var(--text-secondary)' }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLAnchorElement).style.background = 'var(--surface-3)'
                      ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-primary)'
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLAnchorElement).style.background = 'transparent'
                      ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--text-secondary)'
                    }}
                  >
                    <span className="w-7 h-7 rounded-lg flex items-center justify-center"
                      style={{ background: 'var(--surface-3)' }}>
                      <Icon size={14} />
                    </span>
                    {label}
                  </Link>
                ))}

                <div style={{ borderTop: '1px solid var(--border)', margin: '4px 0' }} />

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-150"
                  style={{ color: '#ef4444' }}
                  onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = 'rgba(239,68,68,0.08)'}
                  onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = 'transparent'}
                >
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center"
                    style={{ background: 'rgba(239,68,68,0.1)' }}>
                    <LogOut size={14} />
                  </span>
                  Déconnexion
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
