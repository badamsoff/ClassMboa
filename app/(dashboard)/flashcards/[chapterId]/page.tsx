import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import FlashcardsClient from '@/components/lessons/FlashcardsClient'

export default async function FlashcardsPage({ params }: { params: Promise<{ chapterId: string }> }) {
  const { chapterId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: chapter }, { data: flashcards }] = await Promise.all([
    supabase.from('chapters').select('id, title, subjects(id, name)').eq('id', chapterId).single(),
    supabase.from('flashcards').select('*').eq('chapter_id', chapterId).order('order_index'),
  ])

  if (!chapter) notFound()

  return <FlashcardsClient chapter={chapter} flashcards={flashcards ?? []} />
}
