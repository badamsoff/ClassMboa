import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, Layers, ChevronRight, Bookmark } from 'lucide-react'
import FavoriteButton from '@/components/ui/FavoriteButton'

export default async function FavoritesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: favorites } = await supabase
    .from('favorites')
    .select('id, item_type, item_id, created_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const favs = favorites ?? []

  const lessonIds = favs.filter(f => f.item_type === 'lesson').map(f => f.item_id)
  const chapterIds = favs.filter(f => f.item_type === 'chapter').map(f => f.item_id)

  const [{ data: lessons }, { data: chapters }] = await Promise.all([
    lessonIds.length > 0
      ? supabase.from('lessons').select('id, title, duration_minutes, chapters(id, title, subjects(name, icon))').in('id', lessonIds)
      : Promise.resolve({ data: [] }),
    chapterIds.length > 0
      ? supabase.from('chapters').select('id, title, subjects(id, name, icon)').in('id', chapterIds)
      : Promise.resolve({ data: [] }),
  ])

  const lessonMap = Object.fromEntries((lessons ?? []).map((l: { id: string }) => [l.id, l]))
  const chapterMap = Object.fromEntries((chapters ?? []).map((c: { id: string }) => [c.id, c]))

  return (
    <div className="max-w-3xl mx-auto pb-20 md:pb-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Bookmark size={24} className="text-yellow-500" />
          Mes favoris
        </h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">{favs.length} élément{favs.length > 1 ? 's' : ''} sauvegardé{favs.length > 1 ? 's' : ''}</p>
      </div>

      {favs.length === 0 && (
        <div className="card p-16 text-center">
          <Bookmark size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">Aucun favori pour le moment</p>
          <p className="text-gray-400 dark:text-gray-600 text-sm mt-1">Clique sur le signet dans une leçon ou un chapitre pour le sauvegarder ici</p>
          <Link href="/subjects" className="btn-primary inline-block mt-5 text-sm px-5 py-2.5">Explorer les matières</Link>
        </div>
      )}

      {/* Chapters */}
      {chapterIds.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Layers size={16} className="text-blue-600" /> Chapitres
          </h2>
          <div className="card divide-y divide-gray-50 dark:divide-gray-800">
            {chapterIds.map(id => {
              const ch = chapterMap[id]
              if (!ch) return null
              return (
                <div key={id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                  <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center text-lg shrink-0">
                    {(ch as { subjects?: { icon?: string | null } }).subjects?.icon ?? '📖'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/chapters/${ch.id}`} className="font-medium text-gray-900 dark:text-white text-sm hover:text-blue-600 truncate block">
                      {(ch as { title: string }).title}
                    </Link>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{(ch as { subjects?: { name?: string | null } }).subjects?.name}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <FavoriteButton userId={user.id} itemType="chapter" itemId={id} initialFavorited={true} size={16} />
                    <Link href={`/chapters/${ch.id}`} className="p-2 text-gray-300 dark:text-gray-600 group-hover:text-blue-500 transition-colors">
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Lessons */}
      {lessonIds.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <BookOpen size={16} className="text-green-600" /> Leçons
          </h2>
          <div className="card divide-y divide-gray-50 dark:divide-gray-800">
            {lessonIds.map(id => {
              const l = lessonMap[id]
              if (!l) return null
              return (
                <div key={id} className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                  <div className="w-9 h-9 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center text-lg shrink-0">
                    {(l as { chapters?: { subjects?: { icon?: string | null } | null } | null }).chapters?.subjects?.icon ?? '📄'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/lessons/${l.id}`} className="font-medium text-gray-900 dark:text-white text-sm hover:text-blue-600 truncate block">
                      {(l as { title: string }).title}
                    </Link>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {(l as { chapters?: { title?: string | null; subjects?: { name?: string | null } | null } | null }).chapters?.subjects?.name} · {(l as { chapters?: { title?: string | null } | null }).chapters?.title}
                      {(l as { duration_minutes?: number }).duration_minutes ? ` · ${(l as { duration_minutes: number }).duration_minutes} min` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <FavoriteButton userId={user.id} itemType="lesson" itemId={id} initialFavorited={true} size={16} />
                    <Link href={`/lessons/${l.id}`} className="p-2 text-gray-300 dark:text-gray-600 group-hover:text-blue-500 transition-colors">
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
