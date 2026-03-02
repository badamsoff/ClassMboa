import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminSidebar from '@/components/admin/AdminSidebar'
import { headers } from 'next/headers'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') || ''

  if (pathname === '/admin/login' || pathname.endsWith('/admin/login')) {
    return <>{children}</>
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/admin/login')

  const { data: admin } = await supabase
    .from('admins')
    .select('full_name')
    .eq('id', user.id)
    .single()

  if (!admin) redirect('/admin/login')

  return (
    <div className="flex min-h-screen" style={{ background: '#080c14' }}>
      <AdminSidebar adminName={admin.full_name} />
      <main className="flex-1 overflow-y-auto md:p-8 p-4 pt-20 md:pt-8">
        {children}
      </main>
    </div>
  )
}
