import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import './ConversationDetail.css'

// centralised API base URL (improves readability and maintainability)
const API_BASE = 'http://localhost:8000'

function ConversationDetail() {
  const { conversationId } = useParams()
  const { logout } = useAuth()
  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    // fetch messages from the backend
    async function load() {
      setError(null)
      try {
        const res = await fetch(
          `${API_BASE}/api/conversations/${conversationId}/messages/`,
          { credentials: 'include' },
        )

        if (res.status === 401) {
          await logout()
          return
        }

        const data = await res.json().catch(() => ({}))

        if (cancelled) return

        if (!res.ok) {
          const msg =
            typeof data.error === 'string'
              ? data.error
              : res.status === 404
                ? 'Conversation not found.'
                : 'Unable to load this conversation.'
          setError(msg)
          setLoading(false)
          return
        }

        setConversation(data.conversation)
        setMessages(data.messages)
        setLoading(false)
      } catch (err) {
        if (!cancelled) {
          console.error('Error fetching messages:', err)
          setError('Unable to connect to the server.')
          setLoading(false)
        }
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [conversationId, logout])

  if (loading) return <p>Loading...</p>
  if (error) {
    return (
      <div className="conversation-detail-page">
        <Link to="/conversations" className="back-link">
          ← Back to Conversations
        </Link>
        <p className="error-text" role="alert">
          {error}
        </p>
      </div>
    )
  }

  return (
    <div className="conversation-detail-page">
      <Link to="/conversations" className="back-link">← Back to Conversations</Link>

      <div className="conversation-header">
        <h1>{conversation.customer_name}</h1>
        <span className={`status-badge ${conversation.status}`}>
          {conversation.status}
        </span>
      </div>

      <div className="conversation-meta">
        <span><strong>Started:</strong> {new Date(conversation.start_datetime).toLocaleString()}</span>
        {conversation.end_datetime && (
          <span><strong>Ended:</strong> {new Date(conversation.end_datetime).toLocaleString()}</span>
        )}
        <span><strong>Follow-up sent:</strong> {conversation.follow_up_message_sent ? 'Yes' : 'No'}</span>
      </div>

      <div className="messages-container">
        {messages.map((msg) => (
          <div key={msg.message_id} className={`message-bubble ${msg.sender}`}>
            <div className="message-sender">{msg.sender}</div>
            <div className="message-text">{msg.message_text}</div>
            <div className="message-time">
              {new Date(msg.message_timestamp).toLocaleString([], {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ConversationDetail