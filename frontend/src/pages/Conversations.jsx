import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import './Conversations.css'
import {
  fetchConversations,
  fetchConversationStars,
  setConversationStar,
} from '../api/conversationsApi'

function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [starredSet, setStarredSet] = useState(() => new Set())
  const navigate = useNavigate()

  const isStarred = (conversationId) => starredSet.has(String(conversationId))

  const toggleStar = async (conversationId) => {
    const id = String(conversationId)
    const next = !starredSet.has(id)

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

    const load = async () => {
      try {
        const [convData, starsData] = await Promise.all([
          fetchConversations(),
          fetchConversationStars(),
        ])

        if (cancelled) return

        setConversations(convData)

        const ids = Array.isArray(starsData?.starred_ids) ? starsData.starred_ids : []
        setStarredSet(new Set(ids.map((x) => String(x))))
      } catch (err) {
        console.error('Error fetching conversations:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <p>Loading...</p>

  return (
    <div className="conversations-page">
      <h1>Conversations</h1>
      <ul className="conversations-list">
        {conversations.map((conv) => {
          const starred = isStarred(conv.conversation_id)

          return (
            <li
              key={conv.conversation_id}
              className="conversation-card"
              onClick={() => navigate(`/conversations/${conv.conversation_id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  navigate(`/conversations/${conv.conversation_id}`)
                }
              }}
            >
              <button
                type="button"
                className={`star-button ${starred ? 'starred' : ''}`}
                aria-label={starred ? 'Unflag conversation' : 'Flag conversation'}
                aria-pressed={starred}
                title={starred ? 'Unflag' : 'Flag'}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  toggleStar(conv.conversation_id)
                }}
              >
                {starred ? '★' : '☆'}
              </button>

              <div className="conversation-field">
                <strong>Name:</strong> {conv.customer_name}
              </div>

              <div className="conversation-field">
                <strong>Started:</strong>{' '}
                {new Date(conv.start_datetime).toLocaleDateString()},{' '}
                {new Date(conv.start_datetime).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>

              <div className="conversation-field">
                <strong>Last Message:</strong>{' '}
                {new Date(conv.last_message_datetime).toLocaleDateString()},{' '}
                {new Date(conv.last_message_datetime).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </div>

              <div className="conversation-field">
                <strong>Follow-up:</strong> {conv.follow_up_message_sent ? 'Yes' : 'No'}
              </div>

              <div className="conversation-field">
                <span className={`status-badge ${conv.status}`}>{conv.status}</span>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export default Conversations