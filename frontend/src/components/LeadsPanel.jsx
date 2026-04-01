import '../styles/Conversations.css'
import '../styles/Dashboard.css'

function formatWhen(dt) {
  if (!dt) return 'Not set'
  const d = new Date(dt)
  if (Number.isNaN(d.getTime())) return 'Not set'
  return d.toLocaleString([], {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function LeadsPanel({ totalCount, items, onViewAll }) {
  const shownCount = items.length
  const hiddenCount = Math.max(0, (totalCount || 0) - shownCount)

  return (
    <section aria-labelledby="leads-heading">
      <div className="dashboard-section-header">
        <h2 id="leads-heading" className="dashboard-section-title">Leads</h2>
        <button type="button" className="dashboard-btn" onClick={onViewAll}>
          View all
        </button>
      </div>

      <p className="dashboard-muted" style={{ marginTop: 0 }}>
        Showing <strong>{shownCount}</strong> of <strong>{totalCount}</strong> new lead
        {totalCount === 1 ? '' : 's'}
      </p>

      {shownCount === 0 ? (
        <p className="dashboard-muted">No new leads right now.</p>
      ) : (
        <>
          <ul className="conversations-list conversations-list--leads">
            {items.map((lead) => (
              <li key={lead.lead_id} className="conversation-card conversation-card--leads-row">
                <div className="conversation-field conversation-field--lead-col-name">
                  {lead.customer_name || 'Unnamed'}
                </div>

                <div className="conversation-field conversation-field--lead-col">
                  {lead.qualifying_detail || 'No details'}
                </div>

                <div className="conversation-field conversation-field--lead-col conversation-field--lead-col-right">
                  {formatWhen(lead.preferred_contact_datetime)}
                </div>
              </li>
            ))}
          </ul>

          {hiddenCount > 0 && (
            <p style={{ marginTop: 10 }}>
              <button
                type="button"
                onClick={onViewAll}
                className="dashboard-link-btn"
                aria-label={`View ${hiddenCount} more lead${hiddenCount === 1 ? '' : 's'}`}
              >
                + {hiddenCount === 1 ? 'one more' : `${hiddenCount} more`}
              </button>
            </p>
          )}
        </>
      )}
    </section>
  )
}