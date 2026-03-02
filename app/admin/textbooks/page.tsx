import { createClient } from '@/lib/supabase/server'
import TextbookManager from '@/components/admin/TextbookManager'

export default async function TextbooksPage() {
  const supabase = await createClient()

  const [{ data: textbooks }, { data: seriesList }, { data: subjects }] = await Promise.all([
    supabase
      .from('textbooks')
      .select('*, series:series_id(name, classes:class_id(name)), subjects:subject_id(name, icon)')
      .order('created_at', { ascending: false }),
    supabase
      .from('series')
      .select('id, name, classes:class_id(name)')
      .order('name'),
    supabase
      .from('subjects')
      .select('id, name, icon, series_id')
      .order('name'),
  ])

  return (
    <TextbookManager
      textbooks={textbooks ?? []}
      seriesList={seriesList ?? []}
      subjects={subjects ?? []}
    />
  )
}
