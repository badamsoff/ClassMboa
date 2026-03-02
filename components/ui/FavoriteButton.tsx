'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import toast from 'react-hot-toast'

interface Props {
  userId: string
  itemType: 'lesson' | 'chapter'
  itemId: string
  initialFavorited: boolean
  size?: number
}

export default function FavoriteButton({ userId, itemType, itemId, initialFavorited, size = 18 }: Props) {
  const [favorited, setFavorited] = useState(initialFavorited)
  const [loading, setLoading] = useState(false)

  async function toggle() {
    if (loading) return
    setLoading(true)
    const supabase = createClient()

    if (favorited) {
      await supabase.from('favorites')
        .delete()
        .eq('user_id', userId)
        .eq('item_type', itemType)
        .eq('item_id', itemId)
      setFavorited(false)
      toast.success('Retiré des favoris')
    } else {
      await supabase.from('favorites').insert({ user_id: userId, item_type: itemType, item_id: itemId })
      setFavorited(true)
      toast.success('Ajouté aux favoris !')
    }
    setLoading(false)
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      title={favorited ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      className={`p-2 rounded-xl transition-all ${
        favorited
          ? 'text-yellow-500 hover:text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20'
          : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
      }`}
    >
      {favorited
        ? <BookmarkCheck size={size} />
        : <Bookmark size={size} />
      }
    </button>
  )
}
