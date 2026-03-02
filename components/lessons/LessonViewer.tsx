'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { ChevronRight, CheckCircle2, BookOpen } from 'lucide-react'
import type { Lesson } from '@/types'
import { checkAndAwardBadges } from '@/lib/badges'
import FavoriteButton from '@/components/ui/FavoriteButton'
import LessonNotes from './LessonNotes'

interface LessonWithChapter extends Lesson {
  chapters: {
    id: string
    title: string
    subject_id: string
    subjects: { name: string; id: string } | null
  } | null
}

export default function LessonViewer({
  lesson,
  userId,
  isCompleted,
  isFavorited,
  noteContent,
}: {
  lesson: LessonWithChapter
  userId: string
  isCompleted: boolean
  isFavorited: boolean
  noteContent: string
}) {
  const router = useRouter()
  const [completed, setCompleted] = useState(isCompleted)
  const [loading, setLoading] = useState(false)

    async function markComplete() {
    if (completed) return
    setLoading(true)
    const supabase = createClient()
    await supabase.from('lesson_completions').insert({ user_id: userId, lesson_id: lesson.id })
    await supabase.rpc('add_xp', { p_user_id: userId, p_xp: 10 }).catch(() => null)

    // Notification
    await supabase.from('notifications').insert({
      user_id: userId,
      type: 'lesson_complete',
      title: 'Leçon terminée !',
      message: `Tu as complété "${lesson.title}" · +10 XP`,
      link: `/lessons/${lesson.id}`,
    })

      setCompleted(true)
      toast.success('+10 XP ! Leçon terminée 🎉')
      setLoading(false)
      await checkAndAwardBadges(supabase, userId)
      router.refresh()
  }

  return (
    <div className="max-w-3xl mx-auto pb-20 md:pb-0">
      <nav className="flex items-center gap-1 text-sm text-gray-500 mb-4 flex-wrap">
        <Link href="/subjects" className="hover:text-blue-600">Matières</Link>
        <ChevronRight size={14} />
        <Link href={`/subjects/${lesson.chapters?.subjects?.id}`} className="hover:text-blue-600">
          {lesson.chapters?.subjects?.name}
        </Link>
        <ChevronRight size={14} />
        <Link href={`/chapters/${lesson.chapters?.id}`} className="hover:text-blue-600">{lesson.chapters?.title}</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 font-medium truncate max-w-[150px]">{lesson.title}</span>
      </nav>

      <div className="card p-6 md:p-8">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <span className="badge bg-blue-100 text-blue-700 mb-2 inline-block">Cours</span>
              <h1 className="text-2xl font-bold text-gray-900">{lesson.title}</h1>
              {lesson.duration_minutes > 0 && (
                <p className="text-sm text-gray-500 mt-1">⏱ {lesson.duration_minutes} min de lecture</p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <FavoriteButton userId={userId} itemType="lesson" itemId={lesson.id} initialFavorited={isFavorited} />
              {completed && (
                <div className="flex items-center gap-1 text-green-600 text-sm font-medium">
                  <CheckCircle2 size={18} />
                  <span>Terminé</span>
                </div>
              )}
            </div>
          </div>

        {lesson.content ? (
          <div className="prose prose-sm max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
            {lesson.content}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <BookOpen size={48} className="mb-4 opacity-30" />
            <p className="text-lg font-medium">Contenu en cours de préparation</p>
            <p className="text-sm mt-1">Cette leçon sera disponible prochainement</p>
          </div>
          )}

          <LessonNotes userId={userId} lessonId={lesson.id} initialContent={noteContent} />

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
            <Link href={`/chapters/${lesson.chapters?.id}`} className="btn-secondary text-sm py-2 px-4">
              ← Retour
            </Link>
          <button
            onClick={markComplete}
            disabled={completed || loading}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
              completed
                ? 'bg-green-100 text-green-700 cursor-default'
                : 'btn-primary'
            }`}
          >
            {completed ? (
              <><CheckCircle2 size={16} /> Terminé</>
            ) : loading ? (
              'Enregistrement...'
            ) : (
              <><CheckCircle2 size={16} /> Marquer comme terminé</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
