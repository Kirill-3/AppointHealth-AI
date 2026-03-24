import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router'
import PatientDetails from '../components/PatientDetails'
import './ConversationDetail.css'

function ConversationDetail() {
  const { conversationId } = useParams()
  const [conversation, setConversation] = useState(null)
  const [patient, setPatient] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`http://127.0.0.1:8000/api/conversations/${conversationId}/messages/`)
      .then((res) => {
        if (!res.ok) throw new Error('Conversation not found')
        return res.json()
      })
      .then((data) => {
        console.log('conversation detail response:', data)
        setConversation(data.conversation)
        setPatient(data.patient)
        setMessages(data.messages)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error fetching messages:', err)
        setError(err.message)
        setLoading(false)
      })
  }, [conversationId])

  if (loading) return <p>Loading...</p>
  if (error) return <p className="error-text">Error: {error}</p>

  console.log('messages state:', messages)

  return (
    <div className="conversation-detail-page">
      <Link to="/conversations" className="back-link">← Back to Conversations</Link>

      <div className="conversation-layout">
        <div className="conversation-main">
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
            {messages.length === 0 ? (
              <p>No messages found for this conversation.</p>
            ) : (
              messages.map((msg) => (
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
            )))}
          </div>
        </div>


      </div>
    </div>  
  )
}

export default ConversationDetail