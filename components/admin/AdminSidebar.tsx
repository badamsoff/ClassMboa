'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import {
  Shield, LayoutDashboard, BookOpen, ClipboardList,
  Users, GraduationCap, LogOut, ChevronLeft, ChevronRight, Menu,
  Library, BookMarked, FileText
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

const NAV = [
  { href: '/admin', label: 'Vue d\'ensemble', icon: LayoutDashboard, exact: true },
  { href: '/admin/classes', label: 'Classes & Séries', icon: GraduationCap },
  { href: '/admin/subjects', label: 'Matières', icon: BookOpen },
  { href: '/admin/textbooks', label: 'Manuels', icon: Library },
  { href: '/admin/chapters', label: 'Chapitres', icon: BookMarked },
  { href: '/admin/lessons', label: 'Leçons', icon: FileText },
  { href: '/admin/quizzes', label: 'Quiz', icon: ClipboardList },
  { href: '/admin/users', label: 'Utilisateurs', icon: Users },
]

export default function AdminSidebar({ adminName }: { adminName: string }) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await createClient().auth.signOut()
    toast.success('Déconnecté')
    router.push('/admin/login')
    router.refresh()
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b ${collapsed ? 'justify-center' : ''}`}
        style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
          style={{
            background: 'linear-gradient(135deg, rgba(249,115,22,0.25), rgba(220,38,38,0.2))',
            border: '1px solid rgba(249,115,22,0.35)',
          }}>
          <Shield size={16} className="text-orange-400" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-sm font-black text-white leading-none">ClassMboa</p>
            <p className="text-xs font-bold" style={{ color: 'rgba(249,115,22,0.85)', fontSize: '10px', letterSpacing: '0.08em' }}>ADMIN PANEL</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact
            ? pathname === href
            : pathname.startsWith(href) && href !== '/admin' || (href === '/admin' && pathname === '/admin')
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group ${collapsed ? 'justify-center' : ''}`}
              style={active ? {
                background: 'linear-gradient(135deg, rgba(249,115,22,0.18), rgba(220,38,38,0.12))',
                color: '#fb923c',
                border: '1px solid rgba(249,115,22,0.25)',
              } : {
                color: 'rgba(241,245,249,0.45)',
                border: '1px solid transparent',
              }}
            >
              <Icon size={17} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Admin info + logout */}
      <div className="px-2 pb-4 border-t pt-3" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-2"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-orange-400 shrink-0"
              style={{ background: 'rgba(249,115,22,0.18)' }}>
              {adminName?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white/80 truncate">{adminName}</p>
              <p className="text-xs" style={{ color: 'rgba(249,115,22,0.7)', fontSize: '10px' }}>Administrateur</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          title="Se déconnecter"
          className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all hover:bg-red-500/10 text-white/30 hover:text-red-400 ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={16} className="shrink-0" />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="hidden md:flex flex-col h-screen sticky top-0 shrink-0 transition-all duration-300"
        style={{
          width: collapsed ? '64px' : '220px',
          background: 'rgba(8,12,20,0.98)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <SidebarContent />
        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center z-10 transition-all hover:scale-110"
          style={{
            background: '#0f1724',
            border: '1px solid rgba(255,255,255,0.12)',
            color: 'rgba(241,245,249,0.5)',
          }}
        >
          {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
        </button>
      </aside>

      {/* Mobile topbar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center gap-3 px-4 h-14 border-b"
        style={{
          background: 'rgba(8,12,20,0.97)',
          borderColor: 'rgba(255,255,255,0.06)',
          backdropFilter: 'blur(20px)',
        }}>
        <button onClick={() => setMobileOpen(true)} className="p-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5">
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(220,38,38,0.15))', border: '1px solid rgba(249,115,22,0.3)' }}>
            <Shield size={13} className="text-orange-400" />
          </div>
          <p className="text-sm font-black text-white">ClassMboa <span style={{ color: 'rgba(249,115,22,0.8)', fontSize: '10px' }}>ADMIN</span></p>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="md:hidden fixed inset-0 bg-black/60 z-50 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="md:hidden fixed left-0 top-0 h-full w-64 z-50 flex flex-col"
            style={{ background: '#080c14', borderRight: '1px solid rgba(255,255,255,0.08)' }}>
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  )
}
