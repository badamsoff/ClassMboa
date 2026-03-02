import { createClient } from '@/lib/supabase/server'
import ClassManager from '@/components/admin/ClassManager'

export default async function AdminClassesPage() {
  const supabase = await createClient()

  const [{ data: classes }, { data: series }, { data: subjects }] = await Promise.all([
    supabase.from('classes').select('*').order('level'),
    supabase.from('series').select('*, classes(name)').order('class_id'),
    supabase.from('subjects').select('*, series(name, class_id, classes(name))').order('order_index'),
  ])

  return (
    <ClassManager
      classes={classes ?? []}
      seriesList={series ?? []}
      subjects={subjects ?? []}
    />
  )
}
