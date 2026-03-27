import { useSentimentAnalytics } from './sentiment/useSentimentAnalytics'
import SentimentDistributionPie from './sentiment/charts/SentimentDistribution'
import SentimentOverTimeLine from './sentiment/charts/SentimentOverTime'
import MostNegativeConversationsBar from './sentiment/charts/MostNegativeConversations'
import MostPositiveConversations from './sentiment/charts/MostPositiveConversations'
import SentimentByStatus from './sentiment/charts/SentimentByStatus'
import { computeTrend } from './sentiment/trendUtils'


import '../../styles/Analytics.css'
import '../../styles/SemanticAnalytics.css'

function SemanticAnalytics() {
  const { days, setDays, sender, setSender, data, loading, error, fetchAnalytics } = useSentimentAnalytics()

  const distribution = data?.distribution || { positive: 0, neutral: 0, negative: 0 }
  const totalMessages = (distribution.positive || 0) + (distribution.neutral || 0) + (distribution.negative || 0)
  const overallAvg =
    totalMessages > 0 ? ((distribution.positive || 0) - (distribution.negative || 0)) / totalMessages : 0
  const negativeRate = totalMessages > 0 ? ((distribution.negative || 0) / totalMessages) * 100 : 0
    const conversationCount = data?.meta?.conversation_count ?? 0
    const trend = computeTrend(data?.sentiment_over_time)


  const convCount =
    (Array.isArray(data?.most_negative) ? data.most_negative.length : 0) +
    (Array.isArray(data?.most_positive) ? data.most_positive.length : 0)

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

      {!data && loading && <p style={{ marginTop: 12 }}>Loading…</p>}

      {data && (
        <div style={{ marginTop: 16 }}>
          <div className="semantic-kpis" role="group" aria-label="Semantic analytics KPIs">
            <div className="semantic-kpi">
              <div className="semantic-kpi-label">Messages analyzed</div>
              <div className="semantic-kpi-value">{totalMessages}</div>
            </div>

            <div className="semantic-kpi">
              <div className="semantic-kpi-label">Conversations analysed</div>
              <div className="semantic-kpi-value">{conversationCount}</div>
            </div>

            <div className="semantic-kpi">
              <div className="semantic-kpi-label">Avg sentiment</div>
              <div className="semantic-kpi-value">{overallAvg.toFixed(2)}</div>
            </div>

            <div className="semantic-kpi">
              <div className="semantic-kpi-label">Negative rate</div>
              <div className="semantic-kpi-value">{negativeRate.toFixed(0)}%</div>
            </div>

            <div className="semantic-kpi">
              <div className="semantic-kpi-label">7-day avg (daily)</div>
              <div className="semantic-kpi-value">{trend.last7 == null ? '—' : trend.last7.toFixed(2)}</div>
            </div>

            <div className="semantic-kpi">
              <div className="semantic-kpi-label">Trend vs prev 7 days</div>
              <div className="semantic-kpi-value">
                {trend.delta7 == null ? (
                  '—'
                ) : (
                  <span className={trend.delta7 >= 0 ? 'semantic-trend-pos' : 'semantic-trend-neg'}>
                    {trend.delta7 >= 0 ? '+' : ''}
                    {trend.delta7.toFixed(2)}
                  </span>
                )}
              </div>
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