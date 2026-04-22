import { useState, useMemo, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNavigate, useSearchParams } from 'react-router'
import '../../styles/Conversations.css'
import { sortConversations } from '../../utils/conversationSort'

import { useConversationsList } from '../../hooks/useConversationsList'
import { useConversationStars } from '../../hooks/useConversationStars'
import AiToggleButton from '../../components/AiToggleButton'

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n))
}

function Conversations() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  
  const [searchParams] = useSearchParams()
  const clinicId = searchParams.get('clinic_id') || ''

  const { conversations, loading, error } = useConversationsList({ logout, clinicId })
  const { starredSet, isStarred, toggleStar } = useConversationStars({ clinicId })

  const [sortBy, setSortBy] = useState('name')
  const [nameSortDir, setNameSortDir] = useState('asc')
  const [startedSortDir, setStartedSortDir] = useState('asc')
  const [lastMessageSortDir, setLastMessageSortDir] = useState('asc')
  const [followUpSortDir, setFollowUpSortDir] = useState('asc')
  const [statusSortDir, setStatusSortDir] = useState('asc')
  const [starsSortDir, setStarsSortDir] = useState('desc')

  const [selectedId, setSelectedId] = useState(null)

  const containerRef = useRef(null)
  const draggingRef = useRef(false)

  const DEFAULT_LIST_WIDTH = 380
  const MIN_LIST_WIDTH = 320
  const MAX_LIST_WIDTH = 1400

  const [listWidth, setListWidth] = useState(() => {
    const saved = Number(localStorage.getItem('conversations:listWidth'))
    return Number.isFinite(saved) && saved > 0 ? saved : DEFAULT_LIST_WIDTH
  })

  useEffect(() => {
    localStorage.setItem('conversations:listWidth', String(listWidth))
  }, [listWidth])

  const isPreviewCollapsed = listWidth >= MAX_LIST_WIDTH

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

  const selectedConversation = useMemo(() => {
    if (!selectedId) return null
    return conversations.find((c) => String(c.conversation_id) === String(selectedId)) || null
  }, [conversations, selectedId])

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
    if (sortBy === 'lastMessage')
      return setLastMessageSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'followUp') return setFollowUpSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'status') return setStatusSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    if (sortBy === 'stars') return setStarsSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    return setNameSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
  }

  const openSelected = () => {
    if (!selectedConversation) return
    navigate(`/conversations/${selectedConversation.conversation_id}` + (clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}`: ''))
  }

  const startDrag = (clientX) => {
    draggingRef.current = true
    document.body.style.userSelect = 'none'
    document.body.style.cursor = 'col-resize'
  }

  const endDrag = () => {
    draggingRef.current = false
    document.body.style.userSelect = ''
    document.body.style.cursor = ''
  }

  useEffect(() => {
    const onMove = (e) => {
      if (!draggingRef.current) return
      const el = containerRef.current
      if (!el) return

      const rect = el.getBoundingClientRect()
      const x = e.touches ? e.touches[0].clientX : e.clientX
      const desired = x - rect.left

const max = Math.max(MIN_LIST_WIDTH, rect.width - 240) 
setListWidth(clamp(Math.round(desired), MIN_LIST_WIDTH, max))    }

    const onUp = () => endDrag()

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onUp)

    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onUp)
    }
  }, [])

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

  const previewName = selectedConversation?.customer_name || ''
  const previewStatus = selectedConversation?.status || ''
  const previewSnippet = (selectedConversation?.last_message_snippet || '').trim()
  const previewLastMessageAt = selectedConversation?.last_message_datetime
    ? new Date(selectedConversation.last_message_datetime).toLocaleString()
    : null
  const previewStartedAt = selectedConversation?.start_datetime
    ? new Date(selectedConversation.start_datetime).toLocaleString()
    : null

  return (
    <div
      ref={containerRef}
      className={`conversations-page conversations-shell ${
        isPreviewCollapsed ? 'isPreviewCollapsed' : ''
      }`}
      style={{ gridTemplateColumns: `${listWidth}px 10px 1fr` }}
    >
      <aside className="conversations-sidebar" aria-label="Conversation list">
        <header className="conversations-sidebarHeader">
          <h1 className="conversations-title">Conversations</h1>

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

            <button type="button" className="sort-button" onClick={toggleCurrentDir}>
              Sort {nextDir === 'asc' ? 'Ascending' : 'Descending'}
            </button>
          </div>
        </header>

        <ul className="conversationList" role="list">
          {sortedConversations.map((conv) => {
            const starred = isStarred(conv.conversation_id)
            const isSelected = String(selectedId) === String(conv.conversation_id)

            const lastTime = conv.last_message_datetime
              ? new Date(conv.last_message_datetime).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : ''

            const snippet = (conv.last_message_snippet || '').trim()
            const fallback = conv.start_datetime
              ? `Started ${new Date(conv.start_datetime).toLocaleDateString()}`
              : 'No messages yet'

            return (
              <li key={conv.conversation_id} className="conversationRow">
                <button
                  type="button"
                  className={`conversationRowMain ${isSelected ? 'isSelected' : ''}`}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => setSelectedId(conv.conversation_id)}
                  onDoubleClick={() =>
                    navigate(`/conversations/${conv.conversation_id}` + (clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''))}
                >
                  <div className="conversationAvatar" aria-hidden="true">
                    {(conv.customer_name || '?').slice(0, 1).toUpperCase()}
                  </div>

                  <div className="conversationRowBody">
                    <div className="conversationRowTop">
                      <div className="conversationName">{conv.customer_name}</div>
                      <div className="conversationMeta">
                        {lastTime ? <span className="conversationTime">{lastTime}</span> : null}
                      </div>
                    </div>

                    <div className="conversationRowBottom">
                      <span className={`statusPill ${conv.status}`}>{conv.status}</span>
                      <span className="conversationPreview">{snippet || fallback}</span>
                    </div>
                  </div>
                </button>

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
              </li>
            )
          })}
        </ul>
      </aside>

      <div
        className="conversations-splitter"
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize preview panel"
        tabIndex={0}
        onMouseDown={(e) => startDrag(e.clientX)}
        onTouchStart={(e) => {
          startDrag(e.touches[0].clientX)
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') setListWidth((w) => clamp(w - 24, MIN_LIST_WIDTH, MAX_LIST_WIDTH))
          if (e.key === 'ArrowRight') setListWidth((w) => clamp(w + 24, MIN_LIST_WIDTH, MAX_LIST_WIDTH))
          if (e.key === 'Home') setListWidth(MIN_LIST_WIDTH)
          if (e.key === 'End') setListWidth(MAX_LIST_WIDTH)
        }}
        onDoubleClick={() => {
          setListWidth((w) => (w >= MAX_LIST_WIDTH ? DEFAULT_LIST_WIDTH : MAX_LIST_WIDTH))
        }}
      />

      <main className="conversations-detail" aria-label="Conversation preview" aria-hidden={isPreviewCollapsed}>
        <div className="conversations-detailInner">
          {!selectedConversation ? (
            <div className="detailEmpty">
              <div className="detailEmptyTitle">No conversation selected</div>
              <div className="detailEmptyText">Choose a conversation from the left to see details.</div>
            </div>
          ) : (
            <div className="previewCard">
              <header className="previewHeader">
                <div className="previewTitleRow">
                  <div className="previewTitle">{previewName}</div>

                  <div className="status-button-group">
                    <AiToggleButton 
                      key={selectedConversation.conversation_id}
                      conversationId={selectedConversation.conversation_id} 
                      initialAiStatus={selectedConversation.ai_enabled}
                      currentStatus={selectedConversation.status}
                    />

                    <span className={`statusPill ${previewStatus}`}>{previewStatus}</span>
                  </div>
                </div>

                <div className="previewMeta">
                  {previewLastMessageAt ? (
                    <div>
                      <strong>Last message:</strong> {previewLastMessageAt}
                    </div>
                  ) : null}

                  {previewStartedAt ? (
                    <div>
                      <strong>Started:</strong> {previewStartedAt}
                    </div>
                  ) : null}

                  <div className="previewSnippet" aria-label="Last message snippet">
                    {previewSnippet ? (
                      previewSnippet
                    ) : (
                      <span className="previewSnippetEmpty">No messages yet.</span>
                    )}
                  </div>
                </div>

                <div className="previewActions">
                  <button type="button" className="open-button" onClick={openSelected}>
                    Open conversation
                  </button>
                </div>
              </header>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
export default Conversations