import { useCallback, useEffect, useState } from 'react'

const API_BASE = 'http://localhost:8000'

export function useConversationsList({ logout, clinicId = '', enabled = true } = {}) {  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refreshConversations = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const qs = new URLSearchParams()
      if (clinicId) qs.set('clinic_id', String(clinicId))

      const url = `${API_BASE}/api/conversations/${qs.toString() ? `?${qs.toString()}` : ''}`

      const res = await fetch(url, {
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
  }, [logout, clinicId])

    useEffect(() => {
    if (!enabled) {
      setLoading(false)
      setError(null)
      setConversations([])
      return
    }
    refreshConversations()
  }, [refreshConversations, enabled])

  return {
    conversations,
    loading,
    error,
    refreshConversations,
  }
}