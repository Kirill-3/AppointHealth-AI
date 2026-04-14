import '../styles/Conversations.css'
import '../styles/Dashboard.css'

/**
 * @typedef {Object} LeadItem
 * @property {string|number} lead_id Unique lead identifier.
 * @property {string|null|undefined} customer_name Lead/customer display name.
 * @property {string|null|undefined} qualifying_detail Short description/details captured for the lead.
 * @property {string|null|undefined} preferred_contact_datetime ISO datetime for preferred contact time.
 */

/**
 * Formats an ISO datetime for display in the leads list.
 *
 * @param {string|null|undefined} dt ISO datetime string.
 * @returns {string} Formatted datetime, or "Not set" when missing/invalid.
 */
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

/**
 * @typedef {Object} LeadsPanelProps
 * @property {number} totalCount Total number of leads available.
 * @property {LeadItem[]} items Lead items to render (typically top-N).
 * @property {() => void} onViewAll Navigate to the full leads list.
 */

/**
 * Dashboard panel that previews recent/new leads.
 *
 * - Renders compact lead rows (name, details, preferred contact time).
 * - Shows a "View all" action and a "+ N more" link when results are truncated.
 *
 * @param {LeadsPanelProps} props
 * @returns {import('react').JSX.Element}
 */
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
        <p className="dashboard-muted">You don't have any leads.</p>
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