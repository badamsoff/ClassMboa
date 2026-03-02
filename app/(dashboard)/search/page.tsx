'use client'

import { useState, useEffect, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Search, BookOpen, FileText, BookMarked, Loader2, X, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

interface SearchResult {
  type: 'lesson' | 'quiz' | 'chapter' | 'textbook'
  id: string
  title: string
  subtitle: string
  href: string
  icon: React.ReactNode
}

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const searchParams = useSearchParams()

  // Pre-fill from ?q= param (coming from TopBar search)
  useEffect(() => {
    const q = searchParams.get('q')
    if (q) setQuery(q)
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }
    const timer = setTimeout(() => doSearch(query.trim()), 300)
    return () => clearTimeout(timer)
  }, [query])

  async function doSearch(q: string) {
    setLoading(true)
    const supabase = createClient()
    const pattern = `%${q}%`

    const [
      { data: lessons },
      { data: quizzes },
      { data: chapters },
      { data: textbooks },
    ] = await Promise.all([
      supabase.from('lessons').select('id, title, chapters(title, subjects(name))').ilike('title', pattern).limit(5),
      supabase.from('quizzes').select('id, title, chapters(id, title, subjects(name))').ilike('title', pattern).limit(5),
      supabase.from('chapters').select('id, title, subjects(id, name)').ilike('title', pattern).limit(5),
      supabase.from('textbooks').select('id, title, subject_name, class_level').ilike('title', pattern).limit(5),
    ])

    const all: SearchResult[] = []

    ;(chapters ?? []).forEach((c: { id: string; title: string; subjects: { id: string; name: string } | null }) => {
      all.push({
        type: 'chapter', id: c.id, title: c.title,
        subtitle: c.subjects?.name ?? '',
        href: `/chapters/${c.id}`,
        icon: <BookOpen size={16} className="text-blue-500" />,
      })
    })

    ;(lessons ?? []).forEach((l: { id: string; title: string; chapters: { title: string; subjects: { name: string } | null } | null }) => {
      all.push({
        type: 'lesson', id: l.id, title: l.title,
        subtitle: `${l.chapters?.subjects?.name ?? ''} › ${l.chapters?.title ?? ''}`,
        href: `/lessons/${l.id}`,
        icon: <FileText size={16} className="text-green-500" />,
      })
    })

    ;(quizzes ?? []).forEach((q: { id: string; title: string; chapters: { id: string; title: string; subjects: { name: string } | null } | null }) => {
      all.push({
        type: 'quiz', id: q.id, title: q.title,
        subtitle: `Quiz › ${q.chapters?.subjects?.name ?? ''} › ${q.chapters?.title ?? ''}`,
        href: `/quiz/${q.id}`,
        icon: <span className="text-base">📝</span>,
      })
    })

    ;(textbooks ?? []).forEach((t: { id: string; title: string; subject_name: string | null; class_level: string | null }) => {
      all.push({
        type: 'textbook', id: t.id, title: t.title,
        subtitle: `Manuel · ${t.class_level ?? ''} · ${t.subject_name ?? ''}`,
        href: `/textbooks`,
        icon: <BookMarked size={16} className="text-purple-500" />,
      })
    })

    setResults(all)
    setLoading(false)
  }

  const typeLabel = {
    chapter: 'Chapitre',
    lesson: 'Leçon',
    quiz: 'Quiz',
    textbook: 'Manuel',
  }

  const typeBg = {
    chapter: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    lesson: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400',
    quiz: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400',
    textbook: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
  }

  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <Search size={24} className="text-blue-600" />
        Recherche globale
      </h1>

      {/* Search input */}
      <div className="relative mb-6">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Rechercher une leçon, un quiz, un manuel..."
          className="input-field pl-11 pr-10 py-4 text-base"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
            <X size={16} className="text-gray-400" />
          </button>
        )}
      </div>

      {/* Results */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 size={24} className="animate-spin text-blue-600" />
        </div>
      )}

      {!loading && query && results.length === 0 && (
        <div className="text-center py-12">
          <Search size={40} className="mx-auto text-gray-200 dark:text-gray-700 mb-3" />
          <p className="text-gray-500 dark:text-gray-400">Aucun résultat pour &quot;{query}&quot;</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="card divide-y divide-gray-50 dark:divide-gray-800">
          {results.map((r) => (
            <Link key={`${r.type}-${r.id}`} href={r.href}
              className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
              <div className="w-9 h-9 bg-gray-50 dark:bg-gray-800 rounded-xl flex items-center justify-center shrink-0">
                {r.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white text-sm truncate">{r.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{r.subtitle}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={`badge text-[10px] ${typeBg[r.type]}`}>{typeLabel[r.type]}</span>
                <ChevronRight size={14} className="text-gray-300 dark:text-gray-600 group-hover:text-gray-500 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {!query && (
        <div className="text-center py-12">
          <Search size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">Tape pour commencer la recherche</p>
          <p className="text-gray-400 dark:text-gray-600 text-sm mt-1">Leçons, quiz, chapitres, manuels scolaires</p>
        </div>
      )}
    </div>
  )
}
