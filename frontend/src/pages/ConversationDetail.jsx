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

  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)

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
      const res = await fetch(`http://127.0.0.1:8000/api/conversations/${conversationId}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          follow_up_message_sent: nextFollowUpSent,
        }),
      })

      if (!res.ok) {
        const text = await res.text().catch(() => '')
        throw new Error(text || 'Failed to update conversation')
      }

      const updated = await res.json()
      if (updated.conversation) setConversation(updated.conversation)
      else setConversation((prev) => ({ ...prev, ...(updated.conversation ?? updated) }))

      if (updated.system_message) {
        setMessages((prev) => [...prev, updated.system_message])
      }
    } catch (e) {
      console.error('Error updating conversation:', e)
      setError(e.message || 'Failed to update conversation')
    } finally {
      setUpdatingStatus(false)
    }
  }

  const sendMessage = async () => {
    const text = draft.trim()
    if (!text) return

    setSending(true)
    setError(null)

    try {
      const res = await fetch(
        `http://127.0.0.1:8000/api/conversations/${conversationId}/send-message/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message_text: text, sender: 'staff' }),
        }
      )

      if (!res.ok) {
        const t = await res.text().catch(() => '')
        throw new Error(t || 'Failed to send message')
      }


      const data = await res.json()

      if (data.conversation) setConversation(data.conversation)

      if (Array.isArray(data.messages) && data.messages.length) {
        setMessages((prev) => [...prev, ...data.messages])
      } else if (data.message) {
        setMessages((prev) => [...prev, data.message])
        }

setDraft('')
    } catch (e) {
      console.error('Error sending message:', e)
      setError(e.message || 'Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const onComposerKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p className="error-text">Error: {error}</p>
  if (!conversation) return <p className="error-text">Error: Conversation not found</p>

  const lastMessageIso =
    conversation.last_message_datetime ??
    (messages.length ? messages[messages.length - 1].message_timestamp : null)

  const showOpenedBanner = conversation.status === 'active'

  return (
    <div className="conversation-detail-page">
      <Link to="/conversations" className="back-link">← Back to Conversations</Link>

      <div className="conversation-header">
        <h1>{conversation.customer_name}</h1>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className={`status-badge ${conversation.status}`}>
            {conversation.status}
          </span>

          <button type="button" onClick={toggleConversationStatus} disabled={updatingStatus}>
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

        {lastMessageIso && (
          <span>
            <strong>Last message:</strong>{' '}
            {new Date(lastMessageIso).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
          </span>
        )}

        {conversation.end_datetime && (
          <span><strong>Ended:</strong> {new Date(conversation.end_datetime).toLocaleString()}</span>
        )}

        <span><strong>Follow-up sent:</strong> {conversation.follow_up_message_sent ? 'Yes' : 'No'}</span>
      </div>

       <div className="messages-container">
        {showOpenedBanner && (
          <div className="chat-banner" role="status" aria-live="polite">
            Staff opened the conversation
          </div>
        )}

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

      <div className="message-composer">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={onComposerKeyDown}
          placeholder="Type a message…"
          rows={3}
          disabled={sending}
        />
        <button type="button" onClick={sendMessage} disabled={sending || !draft.trim()}>
          {sending ? 'Sending…' : 'Send'}
        </button>
      </div>
    </div>
  )
}

export default ConversationDetail