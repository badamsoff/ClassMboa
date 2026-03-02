'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Shield, LayoutDashboard, BookOpen, ClipboardList, Users, GraduationCap, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

const NAV = [
  { href: '/admin', label: 'Vue d\'ensemble', icon: LayoutDashboard, exact: true },
  { href: '/admin/classes', label: 'Classes & Matières', icon: GraduationCap },
  { href: '/admin/subjects', label: 'Matières (liste)', icon: BookOpen },
  { href: '/admin/quizzes', label: 'Quiz', icon: ClipboardList },
  { href: '/admin/users', label: 'Utilisateurs', icon: Users },
]

export default function AdminNav({ adminName }: { adminName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await createClient().auth.signOut()
    toast.success('Déconnecté')
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        background: 'rgba(8,12,20,0.95)',
        borderColor: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}
    >
      <div className="max-w-6xl mx-auto px-4 flex items-center gap-4 h-14">
        {/* Logo */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center"
            style={{
              background: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(220,38,38,0.15))',
              border: '1px solid rgba(249,115,22,0.3)',
            }}
          >
            <Shield size={15} className="text-orange-400" />
          </div>
          <div className="hidden sm:block">
            <p className="text-xs font-black text-white leading-none">ClassMboa</p>
            <p className="text-xs font-semibold" style={{ color: 'rgba(249,115,22,0.8)', fontSize: '10px' }}>ADMIN</p>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex items-center gap-1 flex-1 overflow-x-auto scrollbar-hide">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href) && href !== '/admin'
              || (href === '/admin' && pathname === '/admin')
            return (
              <Link key={href} href={href}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200"
                style={active ? {
                  background: 'linear-gradient(135deg, rgba(249,115,22,0.15), rgba(220,38,38,0.1))',
                  color: '#fb923c',
                  border: '1px solid rgba(249,115,22,0.2)',
                } : {
                  color: 'rgba(241,245,249,0.5)',
                  border: '1px solid transparent',
                }}>
                <Icon size={13} />
                <span className="hidden md:inline">{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Admin badge + logout */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-5 h-5 rounded-lg flex items-center justify-center text-xs font-black text-orange-400"
              style={{ background: 'rgba(249,115,22,0.15)' }}>
              {adminName?.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs font-semibold text-white/70 max-w-[80px] truncate">{adminName}</span>
          </div>
          <button onClick={handleLogout}
            className="p-2 rounded-xl hover:bg-red-500/10 text-white/30 hover:text-red-400 transition-all"
            title="Se déconnecter">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </header>
  )
}
