import { useSentimentAnalytics } from './sentiment/useSentimentAnalytics'
import SentimentDistributionPie from './sentiment/charts/SentimentDistribution'
import SentimentOverTimeLine from './sentiment/charts/SentimentOverTime'
import MostNegativeConversationsBar from './sentiment/charts/MostNegativeConversations'
import MostPositiveConversations from './sentiment/charts/MostPositiveConversations'
import SentimentByStatus from './sentiment/charts/SentimentByStatus'

import '../../styles/Analytics.css'
import '../../styles/SemanticAnalytics.css'

function SemanticAnalytics() {
  const { days, setDays, sender, setSender, data, loading, error, fetchAnalytics } = useSentimentAnalytics()

  return (
    <div>
      <h1 className="analytics-title">Semantic Analytics</h1>

      <div className="semantic-controls">
        <label>
          Days:{' '}
          <input
            type="number"
            min={1}
            max={365}
            value={days ?? ''}
            onChange={(e) => {
              const v = e.target.value
              if (v === '') {
                setDays(null)
                return
              }
              setDays(Number(v))
            }}
            onBlur={() => {
              if (days == null || Number.isNaN(days) || days < 1) setDays(14)
              else if (days > 365) setDays(365)
            }}
          />
        </label>

        <label>
          Sender:{' '}
          <select value={sender} onChange={(e) => setSender(e.target.value)}>
            <option value="customer">Customer</option>
            <option value="staff">Staff</option>
            <option value="ai">AI</option>
            <option value="all">All</option>
          </select>
        </label>

        <button type="button" className="semantic-btn" onClick={() => fetchAnalytics('POST')} disabled={loading}>
          {loading ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              Refreshing…
            </>
          ) : (
            'Refresh'
          )}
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
          <div className="semantic-meta">
            <div className="semantic-meta-item">
              <span className="semantic-meta-label">Model</span>
              <span className="semantic-meta-value">{data?.meta?.model}</span>
            </div>

            <div className="semantic-meta-item">
              <span className="semantic-meta-label">Calculated at</span>
              <span className="semantic-meta-value">{data?.computed_at}</span>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 16,
              marginTop: 16,
            }}
          >
            <SentimentDistributionPie distribution={data.distribution} />
            <SentimentOverTimeLine series={data.sentiment_over_time} />

            <SentimentByStatus rows={data.sentiment_by_status} />

            <MostNegativeConversationsBar conversations={data.most_negative} />

            <MostPositiveConversations conversations={data.most_positive} />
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

export default SemanticAnalytics