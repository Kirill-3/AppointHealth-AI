import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router'
import './Conversations.css'

function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  const [sortBy, setSortBy] = useState('name')
  const [nameSortDir, setNameSortDir] = useState('asc')
  const [startedSortDir, setStartedSortDir] = useState('asc')
  const [lastMessageSortDir, setLastMessageSortDir] = useState('asc')
  const [followUpSortDir, setFollowUpSortDir] = useState('asc')
  const [statusSortDir, setStatusSortDir] = useState('asc')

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
    const safeTime = (value) => {
      const t = new Date(value).getTime()
      return Number.isFinite(t) ? t : 0
    }

    const list = [...conversations]

    if (sortBy === 'started') {
      const dir = startedSortDir === 'asc' ? 1 : -1
      return list.sort((a, b) => dir * (safeTime(a.start_datetime) - safeTime(b.start_datetime)))
    }

    if (sortBy === 'lastMessage') {
      const dir = lastMessageSortDir === 'asc' ? 1 : -1
      return list.sort((a, b) => dir * (safeTime(a.last_message_datetime) - safeTime(b.last_message_datetime)))
    }

    if (sortBy === 'followUp') {
      const dir = followUpSortDir === 'asc' ? 1 : -1
      return list.sort((a, b) => {
        const aVal = a.follow_up_message_sent ? 1 : 0
        const bVal = b.follow_up_message_sent ? 1 : 0
        return dir * (aVal - bVal)
      })
    }

    if (sortBy === 'status') {
      const dir = statusSortDir === 'asc' ? 1 : -1
      const rank = (status) => {
        const v = (status ?? '').toString().trim().toLowerCase()
        if (v === 'active') return 0
        if (v === 'closed') return 1
        return 2
      }

      return list.sort((a, b) => dir * (rank(a.status) - rank(b.status)))
    }

    const dir = nameSortDir === 'asc' ? 1 : -1
    return list.sort((a, b) => {
      const nameA = (a.customer_name ?? '').toString().trim()
      const nameB = (b.customer_name ?? '').toString().trim()
      return dir * nameA.localeCompare(nameB, undefined, { sensitivity: 'base' })
    })
  }, [
    conversations,
    sortBy,
    nameSortDir,
    startedSortDir,
    lastMessageSortDir,
    followUpSortDir,
    statusSortDir,
  ])

  if (loading) return <p>Loading...</p>

  return (
    <div className="conversations-page">
      <h1>Conversations</h1>

      <div className="conversations-controls">
        <button
          type="button"
          className="sort-button"
          onClick={() => {
            setSortBy('name')
            setNameSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
          }}
          aria-label={`Sort by name ${nameSortDir === 'asc' ? 'descending' : 'ascending'}`}
        >
          Sort by name: {nameSortDir === 'asc' ? 'A → Z' : 'Z → A'}
        </button>

        <button
          type="button"
          className="sort-button"
          onClick={() => {
            setSortBy('started')
            setStartedSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
          }}
          aria-label={`Sort by started ${startedSortDir === 'asc' ? 'descending' : 'ascending'}`}
        >
          Sort by started: {startedSortDir === 'asc' ? 'Old → New' : 'New → Old'}
        </button>

        <button
          type="button"
          className="sort-button"
          onClick={() => {
            setSortBy('lastMessage')
            setLastMessageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
          }}
          aria-label={`Sort by last message ${lastMessageSortDir === 'asc' ? 'descending' : 'ascending'}`}
        >
          Sort by last message: {lastMessageSortDir === 'asc' ? 'Old → New' : 'New → Old'}
        </button>

        <button
          type="button"
          className="sort-button"
          onClick={() => {
            setSortBy('followUp')
            setFollowUpSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
          }}
          aria-label={`Sort by follow up ${followUpSortDir === 'asc' ? 'descending' : 'ascending'}`}
        >
          Sort by follow up: {followUpSortDir === 'asc' ? 'No → Yes' : 'Yes → No'}
        </button>

        <button
          type="button"
          className="sort-button"
          onClick={() => {
            setSortBy('status')
            setStatusSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
          }}
          aria-label={`Sort by status ${statusSortDir === 'asc' ? 'descending' : 'ascending'}`}
        >
          Sort by status: {statusSortDir === 'asc' ? 'Active → Closed' : 'Closed → Active'}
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