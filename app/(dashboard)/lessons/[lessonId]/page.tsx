import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import LessonViewer from '@/components/lessons/LessonViewer'

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: lesson }, { data: completion }, { data: favorite }, { data: note }] = await Promise.all([
    supabase.from('lessons').select('*, chapters(id, title, subject_id, subjects(name, id))').eq('id', lessonId).single(),
    supabase.from('lesson_completions').select('id').eq('user_id', user.id).eq('lesson_id', lessonId).maybeSingle(),
    supabase.from('favorites').select('id').eq('user_id', user.id).eq('item_type', 'lesson').eq('item_id', lessonId).maybeSingle(),
    supabase.from('lesson_notes').select('content').eq('user_id', user.id).eq('lesson_id', lessonId).maybeSingle(),
  ])

  if (!lesson) notFound()

  return (
    <LessonViewer
      lesson={lesson}
      userId={user.id}
      isCompleted={!!completion}
      isFavorited={!!favorite}
      noteContent={note?.content ?? ''}
    />
  )
}
