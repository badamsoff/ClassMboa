import { createClient } from '@/lib/supabase/server'
import LessonManager from '@/components/admin/LessonManager'

export default async function LessonsPage() {
  const supabase = await createClient()

  const [{ data: lessons }, { data: chapters }] = await Promise.all([
    supabase
      .from('lessons')
      .select('*, chapters:chapter_id(title, subjects:subject_id(name, icon))')
      .order('order_index'),
    supabase
      .from('chapters')
      .select('id, title, subjects:subject_id(name, icon)')
      .order('order_index'),
  ])

  return (
    <LessonManager
      lessons={lessons ?? []}
      chapters={chapters ?? []}
    />
  )
}
