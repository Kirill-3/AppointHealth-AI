import { useMemo } from 'react'
import { useConversationsList } from './useConversationsList'
import { useConversationStars } from './useConversationStars'

const ACTIVE_STATUS_VALUES = new Set(['active'])

export function useConversationsOverview({ logout, topN = 6 } = {}) {
  const {
    conversations,
    loading: conversationsLoading,
    error: conversationsError,
  } = useConversationsList({ logout })

  const {
    starredSet,
    toggleStar,
    starsLoading,
    starsError,
  } = useConversationStars()

  const loading = conversationsLoading || starsLoading
  const error = conversationsError || starsError

  const activeConversations = useMemo(() => {
    const active = conversations.filter((c) =>
      ACTIVE_STATUS_VALUES.has(String(c.status || '').toLowerCase()),
    )

    const arr = [...active]
    arr.sort((a, b) => {
      const aStar = starredSet.has(String(a.conversation_id)) ? 1 : 0
      const bStar = starredSet.has(String(b.conversation_id)) ? 1 : 0
      if (aStar !== bStar) return bStar - aStar

      const aT = new Date(a.last_message_datetime || a.start_datetime || 0).getTime()
      const bT = new Date(b.last_message_datetime || b.start_datetime || 0).getTime()
      return bT - aT
    })

    return arr
  }, [conversations, starredSet])

  const topActive = useMemo(() => activeConversations.slice(0, topN), [activeConversations, topN])

  return {
    loading,
    error,
    conversations,
    starredSet,
    toggleStar,
    activeConversations,
    topActive,
  }
}