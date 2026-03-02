'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { getScoreBg } from '@/lib/utils'
import { ChevronRight, Clock, RotateCcw, Trophy, ChevronLeft } from 'lucide-react'
import type { Quiz, QuizQuestion } from '@/types'
import { checkAndAwardBadges } from '@/lib/badges'

interface BestAttempt {
  score: number
  max_score: number
  xp_earned: number
  completed_at: string
}

type Phase = 'intro' | 'playing' | 'results'

export default function QuizPlayer({
  quiz,
  questions,
  userId,
  bestAttempt,
}: {
  quiz: Quiz & { chapters: { id: string; title: string; subjects: { name: string; id: string } | null } | null }
  questions: QuizQuestion[]
  userId: string
  bestAttempt: BestAttempt | null
}) {
  const router = useRouter()
  const [phase, setPhase] = useState<Phase>('intro')
  const [currentIdx, setCurrentIdx] = useState(0)
  // answers: questionId -> selected option index
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [timeLeft, setTimeLeft] = useState(quiz.time_limit_minutes ? quiz.time_limit_minutes * 60 : null)
  const [score, setScore] = useState(0)
  const [xpEarned, setXpEarned] = useState(0)

  const submitQuiz = useCallback(async (finalAnswers: Record<string, number>) => {
    let correct = 0
    questions.forEach(q => {
      if (finalAnswers[q.id] === q.correct_answer) correct++
    })
    const pct = Math.round((correct / questions.length) * 100)
    const passed = pct >= quiz.passing_score
    const xp = passed ? quiz.xp_reward : Math.round(quiz.xp_reward * 0.2)

    setScore(correct)
    setXpEarned(xp)

    const supabase = createClient()
    await supabase.from('quiz_attempts').insert({
      user_id: userId,
      quiz_id: quiz.id,
      score: correct,
      max_score: questions.length,
      total_questions: questions.length,
      answers: finalAnswers,
      xp_earned: xp,
    })
      await supabase.rpc('add_xp', { p_user_id: userId, p_xp: xp }).catch(() => null)

      // Send notification
      await supabase.from('notifications').insert({
        user_id: userId,
        type: 'quiz_result',
        title: passed ? `Quiz réussi ! 🏆` : `Quiz terminé`,
        message: `${quiz.title} — Score: ${pct}% · ${passed ? `+${xp} XP gagnés` : 'Révise et réessaie !'}`,
        link: `/quiz/${quiz.id}`,
      })

        setPhase('results')
        await checkAndAwardBadges(supabase, userId)
        router.refresh()
  }, [questions, quiz, userId, router])

  // Timer
  useEffect(() => {
    if (phase !== 'playing' || timeLeft === null) return
    if (timeLeft <= 0) {
      submitQuiz(answers)
      return
    }
    const timer = setTimeout(() => setTimeLeft(t => (t ?? 0) - 1), 1000)
    return () => clearTimeout(timer)
  }, [phase, timeLeft, answers, submitQuiz])

  function selectAnswer(idx: number) {
    if (revealed) return
    setSelected(idx)
  }

  function confirmAnswer() {
    if (selected === null) return
    const q = questions[currentIdx]
    const newAnswers = { ...answers, [q.id]: selected }
    setAnswers(newAnswers)
    setRevealed(true)
  }

  function nextQuestion() {
    if (currentIdx + 1 >= questions.length) {
      submitQuiz(answers)
    } else {
      setCurrentIdx(idx => idx + 1)
      setSelected(null)
      setRevealed(false)
    }
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  function resetQuiz() {
    setPhase('playing')
    setCurrentIdx(0)
    setAnswers({})
    setSelected(null)
    setRevealed(false)
    setScore(0)
    setTimeLeft(quiz.time_limit_minutes ? quiz.time_limit_minutes * 60 : null)
  }

  const q = questions[currentIdx]
  const pct = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0
  const passed = pct >= quiz.passing_score
  const prevBestPct = bestAttempt && bestAttempt.max_score > 0
    ? Math.round((bestAttempt.score / bestAttempt.max_score) * 100)
    : null

  const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E']

  // -------- INTRO --------
  if (phase === 'intro') {
    return (
      <div className="max-w-2xl mx-auto pb-20 md:pb-0">
        <nav className="flex items-center gap-1 text-sm text-gray-500 mb-4 flex-wrap">
          <Link href="/subjects" className="hover:text-blue-600">Matières</Link>
          <ChevronRight size={14} />
          <Link href={`/subjects/${quiz.chapters?.subjects?.id}`} className="hover:text-blue-600">{quiz.chapters?.subjects?.name}</Link>
          <ChevronRight size={14} />
          <Link href={`/chapters/${quiz.chapters?.id}`} className="hover:text-blue-600">{quiz.chapters?.title}</Link>
          <ChevronRight size={14} />
          <span className="text-gray-900 font-medium">{quiz.title}</span>
        </nav>
        <div className="card p-8 text-center">
          <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center text-4xl mx-auto mb-6">📝</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{quiz.title}</h1>
          {quiz.description && <p className="text-gray-500 mb-4">{quiz.description}</p>}
          <div className="grid grid-cols-3 gap-4 my-6">
            <div className="bg-gray-50 rounded-2xl p-3">
              <p className="text-2xl font-bold text-gray-900">{questions.length}</p>
              <p className="text-xs text-gray-500 mt-0.5">Questions</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-3">
              <p className="text-2xl font-bold text-blue-600">⚡{quiz.xp_reward}</p>
              <p className="text-xs text-gray-500 mt-0.5">XP à gagner</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-3">
              <p className="text-2xl font-bold text-gray-900">{quiz.passing_score}%</p>
              <p className="text-xs text-gray-500 mt-0.5">Score requis</p>
            </div>
          </div>
          {quiz.time_limit_minutes && (
            <div className="flex items-center justify-center gap-2 text-orange-600 text-sm mb-4">
              <Clock size={16} />
              Temps limité: {quiz.time_limit_minutes} minutes
            </div>
          )}
          {prevBestPct !== null && (
            <div className={`badge ${getScoreBg(prevBestPct)} mb-4`}>
              Meilleur score: {prevBestPct}%
            </div>
          )}
          <button onClick={() => setPhase('playing')} className="btn-primary w-full text-base py-3">
            Commencer le Quiz →
          </button>
          <Link href={`/chapters/${quiz.chapters?.id}`} className="text-sm text-gray-500 hover:underline mt-4 block">
            Retour au chapitre
          </Link>
        </div>
      </div>
    )
  }

  // -------- RESULTS --------
  if (phase === 'results') {
    return (
      <div className="max-w-2xl mx-auto pb-20 md:pb-0">
        <div className="card p-8 text-center">
          <div className="text-6xl mb-4">{passed ? '🏆' : '📚'}</div>
          <h1 className="text-3xl font-bold text-gray-900">{passed ? 'Félicitations!' : 'Continue tes efforts!'}</h1>
          <p className="text-gray-500 mt-2">{passed ? 'Tu as réussi ce quiz!' : `Score minimum requis: ${quiz.passing_score}%`}</p>

          <div className="my-8">
            <div className={`text-6xl font-bold ${passed ? 'text-green-600' : 'text-orange-500'}`}>{pct}%</div>
            <p className="text-gray-500 text-sm mt-2">{score}/{questions.length} bonnes réponses</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-yellow-50 rounded-2xl p-4">
              <p className="text-2xl font-bold text-yellow-600">+{xpEarned}</p>
              <p className="text-sm text-gray-500">XP gagnés</p>
            </div>
            <div className={`rounded-2xl p-4 ${passed ? 'bg-green-50' : 'bg-red-50'}`}>
              <p className={`text-2xl font-bold ${passed ? 'text-green-600' : 'text-red-600'}`}>
                {passed ? 'Réussi ✓' : 'Échoué ✗'}
              </p>
              <p className="text-sm text-gray-500">Résultat</p>
            </div>
          </div>

          {/* Review answers */}
          <div className="text-left space-y-3 mb-8">
            <h3 className="font-bold text-gray-900 text-sm">Récapitulatif</h3>
            {questions.map((qq, i) => {
              const given = answers[qq.id]
              const correct = qq.correct_answer
              const isRight = given === correct
              return (
                <div key={qq.id} className={`p-3 rounded-xl text-sm ${isRight ? 'bg-green-50' : 'bg-red-50'}`}>
                  <p className="font-medium text-gray-700">{i + 1}. {qq.question}</p>
                  <p className={`mt-1 ${isRight ? 'text-green-700' : 'text-red-700'}`}>
                    {isRight
                      ? `✓ ${OPTION_LABELS[correct]}: ${qq.options[correct]}`
                      : `✗ Tu as répondu ${given !== undefined ? OPTION_LABELS[given] : '—'} · Correct: ${OPTION_LABELS[correct]}: ${qq.options[correct]}`
                    }
                  </p>
                  {!isRight && qq.explanation && (
                    <p className="mt-1 text-gray-600 text-xs">{qq.explanation}</p>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex gap-3">
            <button onClick={resetQuiz} className="btn-secondary flex items-center gap-2 flex-1">
              <RotateCcw size={16} /> Réessayer
            </button>
            <Link href={`/chapters/${quiz.chapters?.id}`} className="btn-primary flex items-center gap-2 flex-1 justify-center">
              <Trophy size={16} /> Continuer
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // -------- PLAYING --------
  return (
    <div className="max-w-2xl mx-auto pb-20 md:pb-0">
      {/* Progress */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <button onClick={() => setPhase('intro')} className="p-2 hover:bg-gray-100 rounded-lg">
            <ChevronLeft size={20} className="text-gray-500" />
          </button>
          <span className="text-sm font-medium text-gray-600">{currentIdx + 1} / {questions.length}</span>
        </div>
        {timeLeft !== null && (
          <div className={`flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full ${timeLeft < 60 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-700'}`}>
            <Clock size={14} />
            {formatTime(timeLeft)}
          </div>
        )}
      </div>

      <div className="h-2 bg-gray-100 rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-blue-600 rounded-full transition-all" style={{ width: `${(currentIdx / questions.length) * 100}%` }} />
      </div>

      <div className="card p-6 md:p-8">
        <p className="text-lg font-bold text-gray-900 mb-6 leading-snug">{q.question}</p>

        <div className="space-y-3">
          {q.options.map((optionText, idx) => {
            let cls = 'border-2 border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
            if (revealed) {
              if (idx === q.correct_answer) cls = 'border-2 border-green-500 bg-green-50'
              else if (idx === selected) cls = 'border-2 border-red-400 bg-red-50'
              else cls = 'border-2 border-gray-100 bg-gray-50 opacity-60'
            } else if (idx === selected) {
              cls = 'border-2 border-blue-500 bg-blue-50'
            }

            return (
              <button key={idx} onClick={() => selectAnswer(idx)}
                className={`w-full flex items-center gap-3 p-4 rounded-xl text-left transition-all ${cls}`}>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                  revealed && idx === q.correct_answer ? 'bg-green-500 text-white' :
                  revealed && idx === selected ? 'bg-red-400 text-white' :
                  idx === selected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
                }`}>{OPTION_LABELS[idx]}</span>
                <span className="text-gray-800 font-medium">{optionText}</span>
              </button>
            )
          })}
        </div>

        {revealed && q.explanation && (
          <div className="mt-4 p-4 bg-blue-50 rounded-xl text-sm text-blue-800">
            <span className="font-semibold">Explication: </span>{q.explanation}
          </div>
        )}

        <div className="mt-6 flex justify-end">
          {!revealed ? (
            <button onClick={confirmAnswer} disabled={selected === null}
              className="btn-primary disabled:opacity-40 px-8">
              Valider
            </button>
          ) : (
            <button onClick={nextQuestion} className="btn-primary px-8">
              {currentIdx + 1 >= questions.length ? 'Voir les résultats →' : 'Question suivante →'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
