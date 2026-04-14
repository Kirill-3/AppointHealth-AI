/** @typedef {import('../hooks/useGeneralLeaderboard').LeaderboardRow} LeaderboardRow */

function formatMoney(v) {
  const n = Number(v)
  return `£${Number.isFinite(n) ? n.toFixed(2) : '0.00'}`
}

/**
 * @param {{
 *  rows: LeaderboardRow[],
 *  onSelectClinic: (clinicId: string) => void,
 * }} props
 */
export default function AdminLeaderboardTable({ rows, onSelectClinic }) {
  const list = Array.isArray(rows) ? rows : []

  return (
    <div style={{ marginTop: 16 }}>
      <h3 style={{ margin: '8px 0' }}>Clinic leaderboard</h3>
      <div style={{ overflowX: 'auto' }}>
        <table className="dashboard-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: 8 }}>Clinic</th>
              <th style={{ textAlign: 'right', padding: 8 }}>Conversations</th>
              <th style={{ textAlign: 'right', padding: 8 }}>Appointments</th>
              <th style={{ textAlign: 'right', padding: 8 }}>Revenue</th>
              <th style={{ textAlign: 'right', padding: 8 }}>Conversion</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: 8, opacity: 0.8 }}>
                  No clinics found.
                </td>
              </tr>
            ) : (
              list.map((r) => (
                <tr
                  key={r.clinic_id}
                  onClick={() => onSelectClinic(String(r.clinic_id))}
                  style={{ cursor: 'pointer' }}
                >
                  <td style={{ padding: 8 }}>{r.clinic_name}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{r.total_conversations ?? 0}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{r.total_appointments ?? 0}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{formatMoney(r.total_revenue)}</td>
                  <td style={{ padding: 8, textAlign: 'right' }}>{Number(r.conversion_rate ?? 0).toFixed(1)}%</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <p style={{ marginTop: 8, opacity: 0.75, fontSize: 12 }}>
        Click a clinic to open detailed analytics.
      </p>
    </div>
  )
}
