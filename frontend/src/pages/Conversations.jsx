import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router'
import './Conversations.css'

function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [nameSortDir, setNameSortDir] = useState('asc') // 'asc' | 'desc'
  const navigate = useNavigate()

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

  const sortedConversations = useMemo(() => {
    const dir = nameSortDir === 'asc' ? 1 : -1
    return [...conversations].sort((a, b) => {
      const nameA = (a.customer_name ?? '').toString().trim()
      const nameB = (b.customer_name ?? '').toString().trim()
      return dir * nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
    })
  }, [conversations, nameSortDir])

  if (loading) return <p>Loading...</p>

  return (
    <div className="conversations-page">
      <h1>Conversations</h1>

      <div className="conversations-controls">
        <button
          type="button"
          className="sort-button"
          onClick={() => setNameSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))}
          aria-label={`Sort by name ${nameSortDir === 'asc' ? 'descending' : 'ascending'}`}
        >
          Sort by name: {nameSortDir === 'asc' ? 'A → Z' : 'Z → A'}
        </button>
      </div>

      <ul className="conversations-list">
        {sortedConversations.map((conv) => (
          <li
            key={conv.conversation_id}
            className="conversation-card"
            onClick={() => navigate(`/conversations/${conv.conversation_id}`)}
          >
            <div className="conversation-field">
              <strong>Name:</strong> {conv.customer_name}
            </div>
            <div className="conversation-field">
              <strong>Started:</strong> {new Date(conv.start_datetime).toLocaleDateString()},{' '}
              {new Date(conv.start_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="conversation-field">
              <strong>Last Message:</strong> {new Date(conv.last_message_datetime).toLocaleDateString()},{' '}
              {new Date(conv.last_message_datetime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="conversation-field">
              <strong>Follow-up:</strong> {conv.follow_up_message_sent ? 'Yes' : 'No'}
            </div>
            <div className="conversation-field">
              <span className={`status-badge ${conv.status}`}>{conv.status}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Conversations