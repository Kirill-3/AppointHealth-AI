import { useState, useEffect } from 'react'

function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/conversations/')
      .then((res) => res.json())
      .then((data) => {
        setConversations(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error('Error fetching conversations:', err)
        setLoading(false)
      })
  }, [])

  if (loading) return <p>Loading...</p>

  return (
    <div style={{ padding: '1rem' }}>
      <h1>Conversations</h1>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {conversations.map((conv) => (
          <li
            key={conv.conversation_id}
            style={{
              padding: '1rem',
              marginBottom: '0.5rem',
              background: '#f5f5f5',
              borderRadius: '6px',
            }}
          >
            <div><strong>ID:</strong> {conv.conversation_id}</div>
            <div><strong>Customer ID:</strong> {conv.customer_id}</div>
            <div><strong>Status:</strong> {conv.status}</div>
            <div><strong>Started:</strong> {new Date(conv.start_datetime).toLocaleString()}</div>
            <div><strong>Last Message:</strong> {new Date(conv.last_message_datetime).toLocaleString()}</div>
            <div><strong>Follow-up Sent:</strong> {conv.follow_up_message_sent ? 'Yes' : 'No'}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Conversations