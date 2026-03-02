import { createClient } from '@/lib/supabase/server'
import SubjectManager from '@/components/admin/SubjectManager'

export default async function AdminSubjectsPage() {
  const supabase = await createClient()

  const [{ data: subjects }, { data: series }] = await Promise.all([
    supabase.from('subjects').select('*, series(name, classes(name))').order('order_index'),
    supabase.from('series').select('*, classes(name)').order('class_id'),
  ])

  return <SubjectManager subjects={subjects ?? []} seriesList={series ?? []} />
}
