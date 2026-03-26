import { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:8000'

function Analytics() {
  const [days, setDays] = useState(14)
  const [sender, setSender] = useState('customer')

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchAnalytics = async (method) => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({
        days: String(days),
        sender,
      })

      const url =
        method === 'POST'
          ? `${API_BASE}/api/analytics/sentiment/refresh/?${params}`
          : `${API_BASE}/api/analytics/sentiment/?${params}`

      const res = await fetch(url, { method, credentials: 'include' })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body?.error || 'Failed to load sentiment analytics')

      setData(body)
    } catch (e) {
      setError(e?.message || 'Failed to load sentiment analytics')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics('GET')
  }, [])

  return (
    <div>
      <h1>Analytics</h1>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <label>
          Days:{' '}
          <input
            type="number"
            min={1}
            max={365}
            value={days}
            onChange={(e) => setDays(Number(e.target.value || 14))}
          />
        </label>

        <label>
          Sender:{' '}
          <select value={sender} onChange={(e) => setSender(e.target.value)}>
            <option value="customer">Customer</option>
            <option value="staff">Staff</option>
            <option value="ai">AI</option>
            <option value="system">System</option>
            <option value="all">All</option>
          </select>
        </label>

        <button type="button" onClick={() => fetchAnalytics('POST')} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {error && (
        <p role="alert" style={{ color: 'crimson' }}>
          {error}
        </p>
      )}

      {!data && loading && <p>Loading…</p>}

      {data && (
        <div style={{ marginTop: 16 }}>
          <p>
            <strong>Model:</strong> {data?.meta?.model}
          </p>
          <p>
            <strong>Computed at:</strong> {data?.computed_at}
          </p>

          <h2>Distribution</h2>
          <pre style={{ background: '#111', color: '#eee', padding: 12, overflow: 'auto' }}>
            {JSON.stringify(data.distribution, null, 2)}
          </pre>

          <h2>Sentiment over time</h2>
          <pre style={{ background: '#111', color: '#eee', padding: 12, overflow: 'auto' }}>
            {JSON.stringify(data.sentiment_over_time, null, 2)}
          </pre>

          <h2>Most negative conversations</h2>
          <pre style={{ background: '#111', color: '#eee', padding: 12, overflow: 'auto' }}>
            {JSON.stringify(data.most_negative, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

export default Analytics