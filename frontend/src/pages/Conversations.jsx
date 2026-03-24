import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router'
import './Conversations.css'

// centralised API base URL (improves readability and maintainability)
const API_BASE = 'http://localhost:8000'

function Conversations() {
  const { logout } = useAuth()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    let cancelled = false

    async function load() {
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
            typeof data.error === 'string'
              ? data.error
              : 'Unable to load conversations.',
          )
          setLoading(false)
          return
        }

        setConversations(Array.isArray(data) ? data : [])
        setLoading(false)
      } catch (err) {
        if (!cancelled) {
          console.error('Error fetching conversations:', err)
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

  if (loading) return <p>Loading...</p>

  if (error) {
    return (
      <div className="conversations-page">
        <h1>Conversations</h1>
        <p className="error-text" role="alert">
          {error}
        </p>
      </div>
    )
  }

  return (
    <div className="conversations-page">
      <h1>Conversations</h1>
      <ul className="conversations-list">
        {conversations.map((conv) => (
          <li
            key={conv.conversation_id}
            className="conversation-card"
            onClick={() => navigate(`/conversations/${conv.conversation_id}`)}
          >
            <div className="conversation-field">
              <strong>Name:</strong> {conv.customer_name}
            </div>
            <div className="conversation-field">
              <strong>Started:</strong> {new Date(conv.start_datetime).toLocaleDateString()}, {new Date(conv.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="conversation-field">
              <strong>Last Message:</strong> {new Date(conv.last_message_datetime).toLocaleDateString()}, {new Date(conv.last_message_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="conversation-field">
              <strong>Follow-up:</strong> {conv.follow_up_message_sent ? 'Yes' : 'No'}
            </div>
            <div className="conversation-field">
              <span className={`status-badge ${conv.status}`}>
                {conv.status}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Conversations