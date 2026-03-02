import { createClient } from '@/lib/supabase/server'
import AdminUserManager from '@/components/admin/AdminUserManager'

export default async function AdminUsersPage() {
  const supabase = await createClient()

  const { data: users } = await supabase
    .from('profiles')
    .select('id, full_name, email, role, class_level, series, avatar_url, xp_points, streak_days, is_premium, is_active, created_at')
    .order('created_at', { ascending: false })

  return <AdminUserManager users={users ?? []} />
}
