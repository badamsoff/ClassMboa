import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { BookMarked, Download, Lock, Search } from 'lucide-react'
import type { Textbook } from '@/types'

const subjectIcons: Record<string, string> = {
  'Mathématiques': '📐',
  'Physique-Chimie': '⚗️',
  'SVT': '🧬',
  'Chimie': '🧪',
  'Français': '📝',
  'Philosophie': '💭',
  'Anglais': '🌍',
  'Histoire-Géographie': '🗺️',
  'Informatique': '💻',
  'Économie': '📊',
  'Biologie': '🔬',
}

export default async function TextbooksPage({ searchParams }: { searchParams: { q?: string; subject?: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('class_level, series, is_premium')
    .eq('id', user.id)
    .single()

  // Fetch textbooks: show all + filter by series or class level
  const { data: seriesRecord } = profile?.series
    ? await supabase.from('series').select('id').eq('name', profile.series).maybeSingle()
    : { data: null }

  let query = supabase
    .from('textbooks')
    .select('*')
    .order('class_level')
    .order('subject_name')

  const { data: allTextbooks } = await query

  // Filter matching user's level/series + universal ones
  const textbooks = (allTextbooks ?? []).filter((t: Textbook) => {
    if (!t.series_id && !t.class_level) return true
    if (t.series_id === seriesRecord?.id) return true
    if (!t.series_id && t.class_level === profile?.class_level) return true
    return true // show all for now, highlight relevant ones
  })

  // Apply search
  const q = searchParams.q?.toLowerCase() ?? ''
  const subjectFilter = searchParams.subject ?? ''
  const filtered = textbooks.filter((t: Textbook) => {
    const matchQ = !q || t.title.toLowerCase().includes(q) || (t.author ?? '').toLowerCase().includes(q) || (t.subject_name ?? '').toLowerCase().includes(q)
    const matchSubject = !subjectFilter || t.subject_name === subjectFilter
    return matchQ && matchSubject
  })

  const subjects = [...new Set(textbooks.map((t: Textbook) => t.subject_name).filter(Boolean))] as string[]
  const isMyLevel = (t: Textbook) => t.series_id === seriesRecord?.id || (!t.series_id && t.class_level === profile?.class_level)

  return (
    <div className="max-w-5xl mx-auto pb-20 md:pb-0">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <BookMarked size={26} className="text-blue-600" />
          Manuels Scolaires
        </h1>
        <p className="text-gray-500 text-sm mt-1">Télécharge tes manuels officiels du programme camerounais</p>
      </div>

      {/* Search + filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form method="get" className="flex-1 relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            name="q"
            defaultValue={searchParams.q}
            placeholder="Rechercher un manuel..."
            className="input-field pl-9"
          />
        </form>
        <div className="flex gap-2 flex-wrap">
          <a
            href="/textbooks"
            className={`px-3 py-2 rounded-xl text-sm font-medium transition-all ${!subjectFilter ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            Tous
          </a>
          {subjects.map(s => (
            <a
              key={s}
              href={`/textbooks?subject=${encodeURIComponent(s)}`}
              className={`px-3 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${subjectFilter === s ? 'bg-blue-700 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}
            >
              {subjectIcons[s] ?? '📚'} {s}
            </a>
          ))}
        </div>
      </div>

      {/* Highlight banner */}
      {profile?.class_level && (
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">🎯</span>
          <div>
            <p className="font-semibold text-blue-800 text-sm">
              Manuels recommandés pour ta classe
            </p>
            <p className="text-blue-600 text-xs">
              {profile.class_level}{profile.series ? ` · Série ${profile.series}` : ''} — Les manuels marqués <span className="font-bold">Recommandé</span> correspondent à ton niveau.
            </p>
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <BookMarked size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Aucun manuel trouvé</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((book: Textbook) => {
            const icon = subjectIcons[book.subject_name ?? ''] ?? '📚'
            const recommended = isMyLevel(book)
            const locked = !book.is_free && !profile?.is_premium

            return (
              <div key={book.id} className="card p-5 flex flex-col gap-3 hover:shadow-md transition-all relative">
                {recommended && (
                  <div className="absolute top-3 right-3 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                    Recommandé
                  </div>
                )}
                {/* Cover */}
                <div className="w-full h-32 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl flex items-center justify-center text-5xl">
                  {icon}
                </div>

                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{book.title}</h3>
                  {book.author && <p className="text-xs text-gray-500 mb-0.5">{book.author}</p>}
                  {book.publisher && <p className="text-xs text-blue-500 mb-2">{book.publisher}</p>}
                  {book.description && (
                    <p className="text-xs text-gray-400 line-clamp-2">{book.description}</p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <Download size={12} />
                    {book.download_count} téléchargements
                  </div>
                  {locked ? (
                    <span className="flex items-center gap-1 text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-lg">
                      <Lock size={11} /> Premium
                    </span>
                  ) : book.file_url ? (
                    <a
                      href={book.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-blue-600 font-medium bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Download size={12} />
                      Télécharger
                    </a>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                      Disponible bientôt
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
