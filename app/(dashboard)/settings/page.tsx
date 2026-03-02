import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ProfileSettings from '@/components/profile/ProfileSettings'

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: classes }, { data: seriesList }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('classes').select('*').order('level'),
    supabase.from('series').select('*'),
  ])

  if (!profile) redirect('/login')

  return <ProfileSettings profile={profile} classes={classes ?? []} seriesList={seriesList ?? []} />
}
