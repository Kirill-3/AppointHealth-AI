import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

import { fetchConversationStars, setConversationStar } from '../api/conversationsApi'

const API_BASE = 'http://localhost:8000'
const ACTIVE_STATUS_VALUES = new Set(['active']) // adjust if your backend uses different values

function Dashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [conversations, setConversations] = useState([])
  const [starredSet, setStarredSet] = useState(() => new Set())

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const toggleStar = async (conversationId) => {
    const id = String(conversationId)
    const next = !starredSet.has(id)

    // optimistic update
    setStarredSet((prev) => {
      const copy = new Set(prev)
      if (next) copy.add(id)
      else copy.delete(id)
      return copy
    })

    try {
      await setConversationStar(id, next)
    } catch (err) {
      console.error('Error updating star:', err)
      // revert on failure
      setStarredSet((prev) => {
        const copy = new Set(prev)
        if (next) copy.delete(id)
        else copy.add(id)
        return copy
      })
    }
  }

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const res = await fetch(`${API_BASE}/api/conversations/`, {
          credentials: 'include',
        })

        if (res.status === 401) {
          await logout()
          return
        }

        const data = await res.json().catch(() => ({}))
        if (cancelled) return

        if (!res.ok) {
          setError(
            typeof data?.error === 'string'
              ? data.error
              : 'Unable to load dashboard data.',
          )
          setLoading(false)
          return
        }

        const list = Array.isArray(data) ? data : []
        setConversations(list)

        try {
          const starsData = await fetchConversationStars()
          if (cancelled) return
          const ids = Array.isArray(starsData?.starred_ids)
            ? starsData.starred_ids
            : []
          setStarredSet(new Set(ids.map((x) => String(x))))
        } catch (starsErr) {
          console.error('Error fetching conversation stars:', starsErr)
          if (!cancelled) setStarredSet(new Set())
        }

        if (!cancelled) setLoading(false)
      } catch (err) {
        console.error('Error loading dashboard:', err)
        if (!cancelled) {
          setError('Unable to connect to the server.')
          setLoading(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [logout])

  const activeConversations = useMemo(() => {
    const active = conversations.filter((c) =>
      ACTIVE_STATUS_VALUES.has(String(c.status || '').toLowerCase()),
    )

    // Sort: starred first, then most recent last_message_datetime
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

  const topActive = activeConversations.slice(0, 6)

  if (loading) return <p>Loading...</p>

  if (error) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p role="alert">{error}</p>
      </div>
    )
  }

  return (
    <div>
      <h1>Dashboard</h1>

      <section aria-labelledby="active-conversations-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
          <h2 id="active-conversations-heading">Active conversations</h2>

          <button type="button" onClick={() => navigate('/conversations')}>
            View all
          </button>
        </div>

        <p>
          <strong>{activeConversations.length}</strong> currently active
        </p>

        {topActive.length === 0 ? (
          <p>No active conversations right now.</p>
        ) : (
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {topActive.map((c) => {
              const id = String(c.conversation_id)
              const starred = starredSet.has(id)
              const when = c.last_message_datetime || c.start_datetime

              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/conversations/conversations/${id}`)}
                    style={{
                      display: 'flex',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      padding: 8,
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        aria-label={starred ? 'Unflag conversation' : 'Flag conversation'}
                        aria-pressed={starred}
                        title={starred ? 'Unflag' : 'Flag'}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          toggleStar(id)
                        }}
                        style={{
                          border: '1px solid #000',
                          background: '#fff',
                          borderRadius: 4,
                          width: 32,
                          height: 32,
                          cursor: 'pointer',
                          fontSize: 16,
                          lineHeight: '30px',
                          textAlign: 'center',
                        }}
                      >
                        {starred ? '★' : '☆'}
                      </button>

                      <span>{c.customer_name || 'Unnamed customer'}</span>
                    </span>

                    <span style={{ opacity: 0.75, whiteSpace: 'nowrap' }}>
                      {when
                        ? new Date(when).toLocaleString([], {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      <hr />

      <section aria-labelledby="future-stats-heading">
        <h2 id="future-stats-heading">More stats</h2>
        <p>Add additional dashboard widgets here later (e.g., follow-up rate, avg response time).</p>
      </section>
    </div>
  )
}

export default Dashboard