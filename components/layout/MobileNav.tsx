'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import type { Profile } from '@/types'
import { LayoutDashboard, BookOpen, Trophy, BarChart2, LogOut, BookMarked, Search, Settings, ClipboardList, Target } from 'lucide-react'
import { useState } from 'react'
import Image from 'next/image'
import NotificationBell from './NotificationBell'
import ThemeToggle from './ThemeToggle'

const navItems = [
  { href: '/dashboard', label: 'Accueil', icon: LayoutDashboard },
  { href: '/subjects', label: 'Matières', icon: BookOpen },
  { href: '/exam', label: 'Examen', icon: ClipboardList },
  { href: '/objectives', label: 'Objectifs', icon: Target },
  { href: '/leaderboard', label: 'Top', icon: Trophy },
]

export default function MobileNav({ profile }: { profile: Profile }) {
  const pathname = usePathname()
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      {/* Top bar */}
      <header className="md:hidden bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="text-xl">🎓</span>
          <span className="font-bold text-gray-900 dark:text-white">ClassMboa</span>
        </div>
        <div className="flex items-center gap-1">
          <Link href="/search" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Search size={18} className="text-gray-600 dark:text-gray-400" />
          </Link>
          <NotificationBell userId={profile.id} />
          <button onClick={() => setMenuOpen(!menuOpen)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-400 mb-1" />
            <div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-400 mb-1" />
            <div className="w-5 h-0.5 bg-gray-600 dark:bg-gray-400" />
          </button>
        </div>
      </header>

      {/* Mobile menu drawer */}
      {menuOpen && (
        <div className="md:hidden fixed inset-0 z-40" onClick={() => setMenuOpen(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div className="absolute right-0 top-0 bottom-0 w-64 bg-white dark:bg-gray-900 shadow-xl p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 rounded-full overflow-hidden bg-blue-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                {profile.avatar_url ? (
                  <Image src={profile.avatar_url} alt="avatar" width={40} height={40} className="w-full h-full object-cover" />
                ) : profile.full_name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white text-sm">{profile.full_name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{profile.xp_points} XP</p>
              </div>
            </div>
            <nav className="space-y-1">
              {navItems.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setMenuOpen(false)}
                  className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                    pathname === href ? 'bg-blue-700 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800')}>
                  <Icon size={18} />{label}
                </Link>
              ))}
              <Link href="/search" onClick={() => setMenuOpen(false)}
                className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                  pathname === '/search' ? 'bg-blue-700 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800')}>
                <Search size={18} />Recherche
              </Link>
              <Link href="/textbooks" onClick={() => setMenuOpen(false)}
                className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                  pathname === '/textbooks' ? 'bg-blue-700 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800')}>
                <BookMarked size={18} />Manuels
              </Link>
              <Link href="/stats" onClick={() => setMenuOpen(false)}
                className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                  pathname === '/stats' ? 'bg-blue-700 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800')}>
                <BarChart2 size={18} />Statistiques
              </Link>
              <Link href="/settings" onClick={() => setMenuOpen(false)}
                className={cn('flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                  pathname === '/settings' ? 'bg-blue-700 text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800')}>
                <Settings size={18} />Paramètres
              </Link>
            </nav>
            <div className="mt-4 px-2">
              <ThemeToggle />
            </div>
            <button onClick={handleLogout} className="mt-4 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 w-full">
              <LogOut size={18} />Déconnexion
            </button>
          </div>
        </div>
      )}

      {/* Bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 z-30 flex">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={cn('flex-1 flex flex-col items-center py-2 text-xs font-medium transition-colors',
              pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
                ? 'text-blue-700 dark:text-blue-400' : 'text-gray-400 dark:text-gray-600')}>
            <Icon size={20} />
            <span className="mt-0.5">{label}</span>
          </Link>
        ))}
      </nav>
    </>
  )
}
