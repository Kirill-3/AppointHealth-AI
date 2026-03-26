import { useEffect, useMemo, useState } from 'react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts'

const API_BASE = 'http://localhost:8000'

const COLORS = {
  positive: '#2e7d32',
  neutral: '#757575',
  negative: '#c62828',
}

function formatSentiment(v) {
  if (typeof v !== 'number' || Number.isNaN(v)) return ''
  return v.toFixed(2)
}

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

  const distributionData = useMemo(() => {
    const d = data?.distribution || {}
    return [
      { name: 'positive', value: d.positive ?? 0 },
      { name: 'neutral', value: d.neutral ?? 0 },
      { name: 'negative', value: d.negative ?? 0 },
    ]
  }, [data])

  const timeSeries = useMemo(() => {
    return (data?.sentiment_over_time || []).map((x) => ({
      day: x.day,
      avg_sentiment: typeof x.avg_sentiment === 'number' ? x.avg_sentiment : 0,
    }))
  }, [data])

  const mostNegativeBars = useMemo(() => {
    return (data?.most_negative || []).map((x) => ({
      name: x.customer_name || x.conversation_id?.slice?.(0, 8) || 'Unknown',
      avg_sentiment: typeof x.avg_sentiment === 'number' ? x.avg_sentiment : 0,
      message_count: x.message_count ?? 0,
      status: x.status,
      conversation_id: x.conversation_id,
    }))
  }, [data])

  return (
    <div style={{ padding: 16 }}>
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
        <p role="alert" style={{ color: 'crimson', marginTop: 12 }}>
          {error}
        </p>
      )}

      {!data && loading && <p style={{ marginTop: 12 }}>Loading…</p>}

      {data && (
        <div style={{ marginTop: 16 }}>
          <p style={{ margin: 0 }}>
            <strong>Model:</strong> {data?.meta?.model}
          </p>
          <p style={{ marginTop: 4 }}>
            <strong>Computed at:</strong> {data?.computed_at}
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 16,
              marginTop: 16,
            }}
          >
            <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
              <h2 style={{ marginTop: 0, fontSize: 16 }}>Sentiment distribution</h2>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <PieChart>
                    <Pie
                      data={distributionData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={55}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {distributionData.map((entry) => (
                        <Cell key={entry.name} fill={COLORS[entry.name] || '#8884d8'} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
              <h2 style={{ marginTop: 0, fontSize: 16 }}>Average sentiment over time</h2>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <LineChart data={timeSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis domain={[-1, 1]} />
                    <Tooltip
                      formatter={(value) => formatSentiment(value)}
                      labelFormatter={(label) => `Day: ${label}`}
                    />
                    <Line type="monotone" dataKey="avg_sentiment" stroke="#1976d2" strokeWidth={2} dot />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <p style={{ marginBottom: 0, color: '#555', fontSize: 12 }}>
                Range is mapped to [-1, 1] (negative → neutral → positive).
              </p>
            </div>

            <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
              <h2 style={{ marginTop: 0, fontSize: 16 }}>Most negative conversations</h2>
              <div style={{ width: '100%', height: 260 }}>
                <ResponsiveContainer>
                  <BarChart data={mostNegativeBars} layout="vertical" margin={{ left: 16, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" domain={[-1, 1]} />
                    <YAxis type="category" dataKey="name" width={110} />
                    <Tooltip
                      formatter={(value, name, props) => {
                        if (name === 'avg_sentiment') return [formatSentiment(value), 'Avg sentiment']
                        return [value, name]
                      }}
                      labelFormatter={() => ''}
                    />
                    <Bar dataKey="avg_sentiment" fill={COLORS.negative} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div style={{ marginTop: 8, fontSize: 12 }}>
                {(data?.most_negative || []).map((c) => (
                  <div key={c.conversation_id} style={{ padding: '6px 0', borderTop: '1px solid #eee' }}>
                    <div>
                      <strong>{c.customer_name || c.conversation_id}</strong> ({c.status}) — avg:{' '}
                      {formatSentiment(c.avg_sentiment)} — msgs: {c.message_count}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <details style={{ marginTop: 16 }}>
            <summary>Raw response</summary>
            <pre style={{ background: '#111', color: '#eee', padding: 12, overflow: 'auto' }}>
              {JSON.stringify(data, null, 2)}
            </pre>
          </details>
        </div>
      )}
    </div>
  )
}

export default Analytics