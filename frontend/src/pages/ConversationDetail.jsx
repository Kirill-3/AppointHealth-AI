import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import './ConversationDetail.css'

function ConversationDetail() {
  const { conversationId } = useParams()
  const [conversation, setConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/conversations/${conversationId}/messages/`)
      .then((res) => {
        if (!res.ok) throw new Error('Conversation not found')
        return res.json()
      })
      .then((data) => {
        setConversation(data.conversation)
        setMessages(data.messages)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error fetching messages:', err)
        setError(err.message)
        setLoading(false)
      })
  }, [conversationId])

  const toggleConversationStatus = async () => {
    if (!conversation) return

    const currentStatus = conversation.status
    const nextStatus = currentStatus === 'active' ? 'closed' : 'active'

    const nextFollowUpSent = nextStatus === 'active'

    setUpdatingStatus(true)
    setError(null)

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/conversations/${conversationId}/`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: nextStatus,
            follow_up_message_sent: nextFollowUpSent,
          }),
        }
      )

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(text || 'Failed to update conversation')
      }

      const updated = await res.json()

      setConversation((prev) => ({
        ...prev,
        ...(updated.conversation ?? updated),
      }))
    } catch (e) {
      console.error('Error updating conversation:', e)
      setError(e.message || 'Failed to update conversation')
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p className="error-text">Error: {error}</p>
  if (!conversation) return <p className="error-text">Error: Conversation not found</p>

  return (
    <div className="conversation-detail-page">
      <Link to="/conversations" className="back-link">← Back to Conversations</Link>

      <div className="conversation-header">
        <h1>{conversation.customer_name}</h1>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className={`status-badge ${conversation.status}`}>
            {conversation.status}
          </span>

          <button
            type="button"
            onClick={toggleConversationStatus}
            disabled={updatingStatus}
          >
            {updatingStatus
              ? 'Updating...'
              : conversation.status === 'active'
                ? 'Close conversation'
                : 'Reopen conversation'}
          </button>
        </div>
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