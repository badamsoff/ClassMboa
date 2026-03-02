'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronRight, ChevronLeft, RotateCcw, CheckCircle2, XCircle, Layers } from 'lucide-react'

interface Flashcard {
  id: string
  front: string
  back: string
  order_index: number
}

interface Chapter {
  id: string
  title: string
  subjects: { id: string; name: string } | null
}

export default function FlashcardsClient({ chapter, flashcards }: { chapter: Chapter; flashcards: Flashcard[] }) {
  const [currentIdx, setCurrentIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<Set<string>>(new Set())
  const [unknown, setUnknown] = useState<Set<string>>(new Set())
  const [finished, setFinished] = useState(false)

  const card = flashcards[currentIdx]
  const total = flashcards.length

  function flip() { setFlipped(f => !f) }

  function markKnown() {
    setKnown(prev => new Set(prev).add(card.id))
    setUnknown(prev => { const s = new Set(prev); s.delete(card.id); return s })
    next()
  }

  function markUnknown() {
    setUnknown(prev => new Set(prev).add(card.id))
    setKnown(prev => { const s = new Set(prev); s.delete(card.id); return s })
    next()
  }

  function next() {
    if (currentIdx + 1 >= total) {
      setFinished(true)
    } else {
      setCurrentIdx(i => i + 1)
      setFlipped(false)
    }
  }

  function prev() {
    if (currentIdx > 0) {
      setCurrentIdx(i => i - 1)
      setFlipped(false)
    }
  }

  function restart() {
    setCurrentIdx(0)
    setFlipped(false)
    setKnown(new Set())
    setUnknown(new Set())
    setFinished(false)
  }

  function reviewUnknown() {
    // Filter to only unknown cards - for simplicity restart with all
    restart()
  }

  if (total === 0) {
    return (
      <div className="max-w-xl mx-auto pb-20 md:pb-0 text-center py-16">
        <Layers size={48} className="mx-auto text-gray-200 dark:text-gray-700 mb-4" />
        <p className="text-gray-500 dark:text-gray-400 font-medium">Aucune fiche de révision pour ce chapitre</p>
        <Link href={`/chapters/${chapter.id}`} className="btn-primary inline-block mt-4 text-sm px-4 py-2">
          Retour au chapitre
        </Link>
      </div>
    )
  }

  if (finished) {
    const knownCount = known.size
    const unknownCount = unknown.size
    const pct = Math.round((knownCount / total) * 100)

    return (
      <div className="max-w-xl mx-auto pb-20 md:pb-0">
        <div className="card p-8 text-center">
          <div className="text-6xl mb-4">{pct >= 80 ? '🏆' : pct >= 50 ? '📚' : '💪'}</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Session terminée !</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{chapter.title}</p>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{total}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Cartes</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-4">
              <p className="text-2xl font-bold text-green-600">{knownCount}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Maîtrisées</p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-4">
              <p className="text-2xl font-bold text-red-500">{unknownCount}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">À revoir</p>
            </div>
          </div>

          <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mb-8">
            <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
          </div>

          <div className="flex gap-3">
            <button onClick={restart} className="btn-secondary flex items-center gap-2 flex-1 justify-center text-sm">
              <RotateCcw size={15} /> Recommencer
            </button>
            <Link href={`/chapters/${chapter.id}`} className="btn-primary flex items-center gap-2 flex-1 justify-center text-sm">
              Retour au chapitre
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const isKnown = known.has(card.id)
  const isUnknown = unknown.has(card.id)

  return (
    <div className="max-w-xl mx-auto pb-20 md:pb-0">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-4 flex-wrap">
        <Link href={`/subjects/${chapter.subjects?.id}`} className="hover:text-blue-600">{chapter.subjects?.name}</Link>
        <ChevronRight size={14} />
        <Link href={`/chapters/${chapter.id}`} className="hover:text-blue-600">{chapter.title}</Link>
        <ChevronRight size={14} />
        <span className="text-gray-900 dark:text-white font-medium">Fiches de révision</span>
      </nav>

      {/* Progress */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-500 dark:text-gray-400">{currentIdx + 1} / {total}</span>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-green-600 font-medium">✓ {known.size}</span>
          <span className="text-red-500 font-medium">✗ {unknown.size}</span>
        </div>
      </div>
      <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-blue-500 rounded-full transition-all"
          style={{ width: `${((currentIdx) / total) * 100}%` }} />
      </div>

      {/* Card - flip animation via CSS transform */}
      <div
        className="cursor-pointer mb-6"
        onClick={flip}
        style={{ perspective: '1000px' }}
      >
        <div
          className="relative transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
            minHeight: '240px',
          }}
        >
          {/* Front */}
          <div
            className={`absolute inset-0 card p-8 flex flex-col items-center justify-center text-center backface-hidden ${isKnown ? 'border-green-200 dark:border-green-700' : isUnknown ? 'border-red-200 dark:border-red-700' : ''}`}
            style={{ backfaceVisibility: 'hidden' }}
          >
            <span className="text-xs text-blue-600 dark:text-blue-400 font-semibold uppercase tracking-wider mb-4">Question</span>
            <p className="text-lg font-bold text-gray-900 dark:text-white leading-relaxed">{card.front}</p>
            <p className="text-xs text-gray-400 dark:text-gray-600 mt-6">Clique pour voir la réponse</p>
          </div>
          {/* Back */}
          <div
            className="absolute inset-0 card p-8 flex flex-col items-center justify-center text-center bg-blue-700"
            style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
          >
            <span className="text-xs text-blue-200 font-semibold uppercase tracking-wider mb-4">Réponse</span>
            <p className="text-lg font-bold text-white leading-relaxed">{card.back}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <button onClick={prev} disabled={currentIdx === 0}
          className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40 transition-colors">
          <ChevronLeft size={20} className="text-gray-600 dark:text-gray-400" />
        </button>

        {flipped ? (
          <>
            <button onClick={markUnknown}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-semibold text-sm hover:bg-red-200 dark:hover:bg-red-900/40 transition-colors">
              <XCircle size={18} /> À revoir
            </button>
            <button onClick={markKnown}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 font-semibold text-sm hover:bg-green-200 dark:hover:bg-green-900/40 transition-colors">
              <CheckCircle2 size={18} /> Je sais
            </button>
          </>
        ) : (
          <button onClick={flip}
            className="flex-1 btn-primary py-3 text-sm">
            Voir la réponse
          </button>
        )}

        <button onClick={next}
          className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
          <ChevronRight size={20} className="text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      <button onClick={restart} className="w-full mt-4 text-sm text-gray-400 dark:text-gray-600 hover:text-gray-600 dark:hover:text-gray-400 flex items-center justify-center gap-1 py-2 transition-colors">
        <RotateCcw size={13} /> Recommencer depuis le début
      </button>
    </div>
  )
}
