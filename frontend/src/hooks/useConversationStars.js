import { useCallback, useEffect, useState } from 'react'
import { fetchConversationStars, setConversationStar } from '../api/conversationsApi'

export function useConversationStars({ clinicId= '', enabled = true } = {}) {
  const [starredSet, setStarredSet] = useState(() => new Set())
  const [starsLoading, setStarsLoading] = useState(true)
  const [starsError, setStarsError] = useState(null)

  const refreshStars = useCallback(async () => {
    setStarsLoading(true)
    setStarsError(null)

    try {
      const starsData = await fetchConversationStars(clinicId)
      const ids = Array.isArray(starsData?.starred_ids) ? starsData.starred_ids : []
      setStarredSet(new Set(ids.map((x) => String(x))))
    } catch (err) {
      console.error('Error fetching conversation stars:', err)
      setStarsError('Unable to load starred conversations.')
      setStarredSet(new Set())
    } finally {
      setStarsLoading(false)
    }
  }, [clinicId])

    useEffect(() => {
    if (!enabled) {
      setStarsLoading(false)
      setStarsError(null)
      setStarredSet(new Set())
      return
    }
    refreshStars()
  }, [refreshStars, enabled])

  const isStarred = useCallback((conversationId) => {
    return starredSet.has(String(conversationId))
  }, [starredSet])

  const toggleStar = useCallback(async (conversationId) => {
    const id = String(conversationId)

    const next = !starredSet.has(id)

    setStarredSet((prev) => {
      const copy = new Set(prev)
      if (next) copy.add(id)
      else copy.delete(id)
      return copy
    })

    try {
      await setConversationStar(id, next, clinicId)
    } catch (err) {
      console.error('Error updating star:', err)
      setStarredSet((prev) => {
        const copy = new Set(prev)
        if (next) copy.delete(id)
        else copy.add(id)
        return copy
      })
      throw err
    }
  }, [starredSet, clinicId])

  return {
    starredSet,
    isStarred,
    toggleStar,
    refreshStars,
    starsLoading,
    starsError,
  }
}