import '../styles/Conversations.css'
import '../styles/Dashboard.css'

export default function ActiveConversationsPanel({
  activeCount,
  totalCount,
  items,
  starredSet,
  onToggleStar,
  onViewAll,
  onOpenConversation,
}) {
  const shownCount = items?.length || 0
  const count =
    typeof totalCount === 'number'
      ? totalCount
      : typeof activeCount === 'number'
        ? activeCount
        : 0

  const hiddenCount = Math.max(0, count - shownCount)

  if (count === 0) {
    return (
      <section aria-labelledby="active-conversations-heading">
        <div className="dashboard-section-header">
          <h2 id="active-conversations-heading" className="dashboard-section-title">
            Active conversations
          </h2>
          <button type="button" className="dashboard-btn" onClick={onViewAll}>
            View all
          </button>
        </div>

        <p className="dashboard-muted">No active conversations right now.</p>
      </section>
    )
  }

  return (
    <section aria-labelledby="active-conversations-heading">
      <div className="dashboard-section-header">
        <h2 id="active-conversations-heading" className="dashboard-section-title">
          Active conversations
        </h2>
        <button type="button" className="dashboard-btn" onClick={onViewAll}>
          View all
        </button>
      </div>

      <p className="dashboard-muted" style={{ marginTop: 0 }}>
        Showing <strong>{shownCount}</strong> of <strong>{count}</strong> active
      </p>

      <ul className="conversations-list conversations-list--compact conversations-list--two-col">
        {items.map((conv) => {
          const id = conv.conversation_id
          const isStarred = starredSet?.has(String(id))

          const lastWhen = conv.last_message_datetime || conv.start_datetime
          const lastWhenText = lastWhen
            ? `${new Date(lastWhen).toLocaleDateString()}, ${new Date(lastWhen).toLocaleTimeString(
                [],
                { hour: '2-digit', minute: '2-digit' },
              )}`
            : '—'

          return (
            <li
              key={id}
              className="conversation-card"
              onClick={() => onOpenConversation(String(id))}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  onOpenConversation(String(id))
                }
              }}
            >
              <button
                type="button"
                className={`star-button ${isStarred ? 'starred' : ''}`}
                aria-label={isStarred ? 'Unflag conversation' : 'Flag conversation'}
                aria-pressed={isStarred}
                title={isStarred ? 'Unflag' : 'Flag'}
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onToggleStar?.(String(id))
                }}
              >
                {isStarred ? '★' : '☆'}
              </button>

              <div className="conversation-field conversation-field--title">
                {conv.customer_name || 'Unnamed customer'}
              </div>

              <div className="conversation-field conversation-field--meta">
                Last message: {lastWhenText}
              </div>
            </li>
          )
        })}
      </ul>

      {hiddenCount > 0 && (
        <p style={{ marginTop: 10 }}>
          <button
            type="button"
            onClick={onViewAll}
            className="dashboard-link-btn"
            aria-label={`View ${hiddenCount} more active conversation${hiddenCount === 1 ? '' : 's'}`}
          >
            + {hiddenCount === 1 ? 'one more' : `${hiddenCount} more`}
          </button>
        </p>
      )}
    </section>
  )
}