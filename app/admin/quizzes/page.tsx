import { createClient } from '@/lib/supabase/server'
import QuizManager from '@/components/admin/QuizManager'

export default async function AdminQuizzesPage() {
  const supabase = await createClient()

  const [{ data: quizzes }, { data: chapters }] = await Promise.all([
    supabase.from('quizzes').select('*, chapters(title, subjects(name))').order('created_at', { ascending: false }),
    supabase.from('chapters').select('*, subjects(name, series(name, classes(name)))').order('order_index'),
  ])

  return <QuizManager quizzes={quizzes ?? []} chapters={chapters ?? []} />
}
