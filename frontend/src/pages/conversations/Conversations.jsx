import { useState, useEffect, useMemo } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate } from 'react-router'
import '../../styles/Conversations.css'
import { sortConversations } from '../../utils/conversationSort'

import {
  fetchConversationStars,
  setConversationStar,
} from '../../api/conversationsApi'

const API_BASE = 'http://localhost:8000'

function Conversations() {
  const { logout } = useAuth()
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [sortBy, setSortBy] = useState('name')
  const [nameSortDir, setNameSortDir] = useState('asc')
  const [startedSortDir, setStartedSortDir] = useState('asc')
  const [lastMessageSortDir, setLastMessageSortDir] = useState('asc')
  const [followUpSortDir, setFollowUpSortDir] = useState('asc')
  const [statusSortDir, setStatusSortDir] = useState('asc')
  const [starsSortDir, setStarsSortDir] = useState('desc')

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

        const list = Array.isArray(data) ? data : []
        setConversations(list)

        try {
          const starsData = await fetchConversationStars()
          if (cancelled) return
          const ids = Array.isArray(starsData?.starred_ids)
            ? starsData.starred_ids
            : []
          setStarredSet(new Set(ids.map((x) => String(x))))
        } catch (starsErr) {
          console.error('Error fetching conversation stars:', starsErr)
          if (!cancelled) setStarredSet(new Set())
        }

        if (!cancelled) setLoading(false)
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

  const sortedConversations = useMemo(() => {
    if (sortBy === 'stars') {
      const dir = starsSortDir === 'desc' ? 1 : -1
      const arr = [...conversations]
      arr.sort((a, b) => {
        const aStar = starredSet.has(String(a.conversation_id)) ? 1 : 0
        const bStar = starredSet.has(String(b.conversation_id)) ? 1 : 0

        if (aStar !== bStar) return (bStar - aStar) * dir

        const aName = (a.customer_name || '').toLowerCase()
        const bName = (b.customer_name || '').toLowerCase()
        return aName.localeCompare(bName)
      })
      return arr
    }

    return sortConversations(conversations, sortBy, {
      name: nameSortDir,
      started: startedSortDir,
      lastMessage: lastMessageSortDir,
      followUp: followUpSortDir,
      status: statusSortDir,
    })
  }, [
    conversations,
    starredSet,
    sortBy,
    nameSortDir,
    startedSortDir,
    lastMessageSortDir,
    followUpSortDir,
    statusSortDir,
    starsSortDir,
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
            : sortBy === 'stars'
              ? starsSortDir
              : nameSortDir

  const nextDir = currentDir === 'asc' ? 'desc' : 'asc'

  const toggleCurrentDir = () => {
    if (sortBy === 'started') return setStartedSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'lastMessage') return setLastMessageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'followUp') return setFollowUpSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'status') return setStatusSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'stars') return setStarsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    return setNameSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
  }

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
            <option value="stars">Stars</option>
          </select>
        </label>

        <button
          type="button"
          className="sort-button"
          onClick={toggleCurrentDir}
          aria-label={`Set sort direction to ${nextDir === 'asc' ? 'ascending' : 'descending'} (currently ${currentDir === 'asc' ? 'ascending' : 'descending'})`}
        >
          Sort {nextDir === 'asc' ? 'Ascending' : 'Descending'}
        </button>
      </div>

      <ul className="conversations-list">
        {sortedConversations.map((conv) => {
          const starred = isStarred(conv.conversation_id)

          return (
            <li
              key={conv.conversation_id}
              className="conversation-card"
              onClick={() => navigate(`/conversations/conversations/${conv.conversation_id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  navigate(`/conversations/conversations/${conv.conversation_id}`)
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
