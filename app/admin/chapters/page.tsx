import { createClient } from '@/lib/supabase/server'
import ChapterManager from '@/components/admin/ChapterManager'

export default async function ChaptersPage() {
  const supabase = await createClient()

  const [{ data: chapters }, { data: subjects }] = await Promise.all([
    supabase
      .from('chapters')
      .select('*, subjects:subject_id(name, icon, series:series_id(name, classes:class_id(name)))')
      .order('order_index'),
    supabase
      .from('subjects')
      .select('id, name, icon, series:series_id(name, classes:class_id(name))')
      .order('name'),
  ])

  return (
    <ChapterManager
      chapters={chapters ?? []}
      subjects={subjects ?? []}
    />
  )
}
