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
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <h2 id="leads-heading">Leads</h2>
        <button type="button" onClick={onViewAll}>
          View all
        </button>
      </div>

      <p style={{ marginTop: 0 }}>
        Showing <strong>{shownCount}</strong> of <strong>{totalCount}</strong> new lead
        {totalCount === 1 ? '' : 's'}
      </p>

      {shownCount === 0 ? (
        <p>No new leads right now.</p>
      ) : (
        <>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8 }}>
            {items.map((lead) => (
              <li
                key={lead.lead_id}
                style={{ border: '1px solid #000', borderRadius: 4, padding: 12 }}
              >
                <div style={{ fontWeight: 700 }}>{lead.customer_name || 'Unnamed'}</div>
                <div style={{ opacity: 0.85 }}>{lead.qualifying_detail || 'No details'}</div>
                <div style={{ marginTop: 6, fontSize: 14, opacity: 0.85 }}>
                  Preferred contact: {formatWhen(lead.preferred_contact_datetime)}
                </div>
              </li>
            ))}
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
                aria-label={`View ${hiddenCount} more lead${hiddenCount === 1 ? '' : 's'}`}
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