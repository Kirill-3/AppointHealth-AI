import { useCallback, useEffect, useState } from 'react'
import useActiveClinicId from './useActiveClinicId'

const API_BASE = 'http://localhost:8000'

export function useConversationsList({ logout } = {}) {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const activeClinicId = useActiveClinicId()

  const refreshConversations = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const qs = new URLSearchParams()
      if (activeClinicId) qs.set('clinic_id', String(activeClinicId))

      const res = await fetch(`${API_BASE}/api/conversations/?${qs.toString()}`, {
        credentials: 'include',
      })

      if (res.status === 401) {
        await logout?.()
        return
      }

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        setError(typeof data?.error === 'string' ? data.error : 'Unable to load conversations.')
        setConversations([])
        setLoading(false)
        return
      }

      const list = Array.isArray(data) ? data : []
      setConversations(list)
      setLoading(false)
    } catch (err) {
      console.error('Error fetching conversations:', err)
      setError('Unable to connect to the server.')
      setConversations([])
      setLoading(false)
    }
  }, [logout, activeClinicId])

  useEffect(() => {
    refreshConversations()
  }, [refreshConversations])

  return {
    conversations,
    loading,
    error,
    refreshConversations,
  }
}