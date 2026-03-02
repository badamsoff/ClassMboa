import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { subjectColor } from '@/lib/utils'
import { BookOpen, ChevronRight } from 'lucide-react'
import type { Subject } from '@/types'

export default async function SubjectsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('series').eq('id', user.id).single()

  // Find the series record by name to get its id
  let seriesId: string | null = null
  if (profile?.series) {
    const { data: seriesRecord } = await supabase
      .from('series')
      .select('id')
      .eq('name', profile.series)
      .maybeSingle()
    seriesId = seriesRecord?.id ?? null
  }

  const { data: subjects } = seriesId
    ? await supabase.from('subjects').select('*').eq('series_id', seriesId).order('order_index')
    : { data: [] }

  return (
    <div className="max-w-4xl mx-auto pb-20 md:pb-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mes Matières</h1>
        <p className="text-gray-500 text-sm mt-1">Explore et progresse dans tes matières</p>
      </div>

      {!subjects || subjects.length === 0 ? (
        <div className="card p-12 text-center">
          <BookOpen size={48} className="text-gray-300 mx-auto mb-4" />
          <h3 className="font-semibold text-gray-700 mb-2">Aucune matière disponible</h3>
          <p className="text-gray-400 text-sm">
            {!profile?.series
              ? 'Veuillez compléter votre profil avec votre série.'
              : 'Les matières pour ta série seront bientôt disponibles.'}
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(subjects as Subject[]).map((subject) => {
            const colors = subjectColor(subject.color)
            return (
              <Link key={subject.id} href={`/subjects/${subject.id}`}
                className="card p-5 hover:shadow-md transition-all hover:-translate-y-0.5 group block">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-12 h-12 ${colors.bg} rounded-2xl flex items-center justify-center text-2xl`}>
                    {subject.icon ?? '📚'}
                  </div>
                  <ChevronRight size={18} className="text-gray-300 group-hover:text-gray-500 transition-colors mt-1" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{subject.name}</h3>
                {subject.description && <p className="text-xs text-gray-500 mb-3 line-clamp-2">{subject.description}</p>}
                <span className="text-xs text-gray-400">Voir les chapitres →</span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
