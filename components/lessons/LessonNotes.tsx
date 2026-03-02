'use client'

import { useState, useRef, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { StickyNote, Save, CheckCircle2, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

interface Props {
  userId: string
  lessonId: string
  initialContent: string
}

export default function LessonNotes({ userId, lessonId, initialContent }: Props) {
  const [content, setContent] = useState(initialContent)
  const [saved, setSaved] = useState(true)
  const [saving, setSaving] = useState(false)
  const [open, setOpen] = useState(false)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function handleChange(val: string) {
    setContent(val)
    setSaved(false)
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => save(val), 1500)
  }

  async function save(text: string) {
    setSaving(true)
    const supabase = createClient()
    await supabase.from('lesson_notes').upsert({
      user_id: userId,
      lesson_id: lessonId,
      content: text,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id,lesson_id' })
    setSaved(true)
    setSaving(false)
  }

  async function saveNow() {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    await save(content)
    toast.success('Notes sauvegardées !')
  }

  useEffect(() => {
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current) }
  }, [])

  return (
    <div className="mt-6 border-t border-gray-100 dark:border-gray-800 pt-6">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors w-full"
      >
        <StickyNote size={16} className="text-yellow-500" />
        <span>Mes notes</span>
        {content && !open && <span className="ml-auto text-xs text-yellow-600 dark:text-yellow-400">{content.length} car.</span>}
        <span className="ml-auto text-xs text-gray-400">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mt-3">
          <textarea
            value={content}
            onChange={e => handleChange(e.target.value)}
            placeholder="Écris tes notes, résumés, formules importantes..."
            rows={6}
            className="input-field resize-y text-sm leading-relaxed font-mono"
          />
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-gray-400 dark:text-gray-600">
              {saving ? (
                <span className="flex items-center gap-1"><Loader2 size={11} className="animate-spin" /> Sauvegarde...</span>
              ) : saved ? (
                <span className="flex items-center gap-1 text-green-600"><CheckCircle2 size={11} /> Sauvegardé</span>
              ) : (
                'Modifications non sauvegardées'
              )}
            </span>
            <button onClick={saveNow} className="flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 font-medium px-3 py-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors">
              <Save size={12} /> Sauvegarder
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
