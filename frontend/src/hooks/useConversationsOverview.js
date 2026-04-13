import { useMemo } from 'react'
import { useConversationsList } from './useConversationsList'
import { useConversationStars } from './useConversationStars'

const ACTIVE_STATUS_VALUES = new Set(['active'])

/**
 * @typedef {Object} ConversationsOverviewParams
 * @property {() => (void|Promise<void>)} [logout] Callback invoked when underlying hooks receive a 401.
 * @property {number} [topN=6] Maximum number of active conversations returned in `topActive`.
 */

/**
 * @typedef {Object} ConversationsOverviewResult
 * @property {boolean} loading True when either the conversations list or stars are loading.
 * @property {string|null} error First error encountered from the conversations list or stars.
 * @property {Set<string>} starredSet Set of starred conversation IDs.
 * @property {(conversationId: string) => (void|Promise<void>)} toggleStar Toggle the star for a conversation id.
 * @property {Array<any>} activeConversations All active conversations (sorted: starred first, then most recent).
 * @property {Array<any>} topActive Top-N active conversations (subset of `activeConversations`).
 */

/**
 * Combines conversation list + star state to produce:
 * - all "active" conversations (sorted)
 * - a "top N" preview list
 *
 * Sorting rules:
 * 1) Starred conversations first
 * 2) Most recently active first (by `last_message_datetime`, falling back to `start_datetime`)
 *
 * @param {ConversationsOverviewParams} [params]
 * @returns {ConversationsOverviewResult}
 */
export function useConversationsOverview({ logout, topN = 6, clinicId = '', enabled = true } = {}) {  const {
    conversations,
    loading: conversationsLoading,
    error: conversationsError,
    } = useConversationsList({ logout, clinicId, enabled })

  const { starredSet, toggleStar, starsLoading, starsError } = useConversationStars({ clinicId, enabled })

  const loading = conversationsLoading || starsLoading
  const error = conversationsError || starsError

  const activeConversations = useMemo(() => {
    const list = Array.isArray(conversations) ? conversations : []

    const active = list.filter((c) =>
      ACTIVE_STATUS_VALUES.has(String(c.status || '').toLowerCase()),
    )

    const arr = [...active]
    arr.sort((a, b) => {
      const aStar = starredSet.has(String(a.conversation_id)) ? 1 : 0
      const bStar = starredSet.has(String(b.conversation_id)) ? 1 : 0
      if (aStar !== bStar) return bStar - aStar

      const aTime = new Date(a.last_message_datetime || a.start_datetime || 0).getTime()
      const bTime = new Date(b.last_message_datetime || b.start_datetime || 0).getTime()

      const aT = Number.isFinite(aTime) ? aTime : 0
      const bT = Number.isFinite(bTime) ? bTime : 0
      return bT - aT
    })

    return arr
  }, [conversations, starredSet])

  const topActive = useMemo(() => {
    return activeConversations.slice(0, topN)
  }, [activeConversations, topN])

  return {
    loading,
    error,
    starredSet,
    toggleStar,
    activeConversations,
    topActive,
  }
}