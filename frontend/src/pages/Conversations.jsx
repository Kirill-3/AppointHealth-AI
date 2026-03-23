import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router'
import './Conversations.css'
import { sortConversations } from '../utils/conversationSort'

import {
  fetchConversations,
  fetchConversationStars,
  setConversationStar,
} from '../api/conversationsApi'

function Conversations() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)

  const [sortBy, setSortBy] = useState('name')
  const [nameSortDir, setNameSortDir] = useState('asc')
  const [startedSortDir, setStartedSortDir] = useState('asc')
  const [lastMessageSortDir, setLastMessageSortDir] = useState('asc')
  const [followUpSortDir, setFollowUpSortDir] = useState('asc')
  const [statusSortDir, setStatusSortDir] = useState('asc')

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

  const sortedConversations = useMemo(() => {
    return sortConversations(conversations, sortBy, {
      name: nameSortDir,
      started: startedSortDir,
      lastMessage: lastMessageSortDir,
      followUp: followUpSortDir,
      status: statusSortDir,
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

  const currentDir =
    sortBy === 'started'
      ? startedSortDir
      : sortBy === 'lastMessage'
        ? lastMessageSortDir
        : sortBy === 'followUp'
          ? followUpSortDir
          : sortBy === 'status'
            ? statusSortDir
            : nameSortDir

  const toggleCurrentDir = () => {
    if (sortBy === 'started') return setStartedSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'lastMessage') return setLastMessageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'followUp') return setFollowUpSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'status') return setStatusSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    return setNameSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
  }

  if (loading) return <p>Loading...</p>

  return (
    <div className="conversations-page">
      <h1>Conversations</h1>

      <div className="conversations-controls">
        <label>
          Sort by:{' '}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort conversations by"
          >
            <option value="name">Name</option>
            <option value="started">Started</option>
            <option value="lastMessage">Last message</option>
            <option value="followUp">Follow up</option>
            <option value="status">Status</option>
          </select>
        </label>

        <button
          type="button"
          className="sort-button"
          onClick={toggleCurrentDir}
          aria-label={`Toggle sort direction (currently ${currentDir === 'asc' ? 'ascending' : 'descending'})`}
        >
          {currentDir === 'asc' ? 'Ascending' : 'Descending'}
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