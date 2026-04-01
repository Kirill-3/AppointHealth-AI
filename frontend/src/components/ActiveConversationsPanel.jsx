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
  const count = typeof totalCount === 'number' ? totalCount : (typeof activeCount === 'number' ? activeCount : 0)
  const hiddenCount = Math.max(0, count - shownCount)

  return (
    <section aria-labelledby="active-conversations-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <h2 id="active-conversations-heading">Active conversations</h2>

        <button type="button" onClick={onViewAll}>
          View all
        </button>
      </div>

      <p style={{ marginTop: 0 }}>
        Showing <strong>{shownCount}</strong> of <strong>{count}</strong> active
      </p>

      {shownCount === 0 ? (
        <p>No active conversations right now.</p>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {items.map((c) => {
              const id = String(c.conversation_id)
              const starred = starredSet?.has(id)
              const when = c.last_message_datetime || c.start_datetime

              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => onOpenConversation(id)}
                    style={{
                      display: 'flex',
                      width: '100%',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 12,
                      padding: 8,
                      textAlign: 'left',
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        type="button"
                        aria-label={starred ? 'Unflag conversation' : 'Flag conversation'}
                        aria-pressed={!!starred}
                        title={starred ? 'Unflag' : 'Flag'}
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          onToggleStar?.(id)
                        }}
                        style={{
                          border: '1px solid #000',
                          background: '#fff',
                          borderRadius: 4,
                          width: 32,
                          height: 32,
                          cursor: 'pointer',
                          fontSize: 16,
                          lineHeight: '30px',
                          textAlign: 'center',
                        }}
                      >
                        {starred ? '★' : '☆'}
                      </button>

                      <span>{c.customer_name || 'Unnamed customer'}</span>
                    </span>

                    <span style={{ opacity: 0.75, whiteSpace: 'nowrap' }}>
                      {when
                        ? new Date(when).toLocaleString([], {
                            year: 'numeric',
                            month: '2-digit',
                            day: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : ''}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {hiddenCount > 0 && (
            <p style={{ marginTop: 10 }}>
              <button
                type="button"
                onClick={onViewAll}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  color: 'inherit',
                  font: 'inherit',
                }}
                aria-label={`View ${hiddenCount} more active conversation${hiddenCount === 1 ? '' : 's'}`}
              >
                + {hiddenCount} more
              </button>
            </p>
          )}
        </>
      )}
    </section>
  )
}