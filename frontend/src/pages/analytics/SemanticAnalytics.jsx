import { useSentimentAnalytics } from './sentiment/useSentimentAnalytics'
import SentimentDistributionPie from './sentiment/charts/SentimentDistribution'
import SentimentOverTimeLine from './sentiment/charts/SentimentOverTime'
import MostNegativeConversationsBar from './sentiment/charts/MostNegativeConversations'
import MostPositiveConversations from './sentiment/charts/MostPositiveConversations'
import SentimentByStatus from './sentiment/charts/SentimentByStatus'

function SemanticAnalytics() {
  const { days, setDays, sender, setSender, data, loading, error, fetchAnalytics } = useSentimentAnalytics()

  return (
    <div>
      <h1 style={{ marginTop: 0 }}>Semantic Analytics</h1>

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
            <strong>Calculated at:</strong> {data?.computed_at}
          </p>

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

            {/* NEW */}
            <SentimentByStatus rows={data.sentiment_by_status} />

            <MostNegativeConversationsBar conversations={data.most_negative} />

            {/* NEW */}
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