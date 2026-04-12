import { useSentimentAnalytics } from '../../hooks/useSentimentAnalytics'
import SentimentDistributionPie from './sentiment/charts/SentimentDistribution'
import SentimentOverTimeLine from './sentiment/charts/SentimentOverTime'
import MostNegativeConversationsBar from './sentiment/charts/MostNegativeConversations'
import MostPositiveConversations from './sentiment/charts/MostPositiveConversations'
import SentimentByStatus from './sentiment/charts/SentimentByStatus'
import { computeTrend } from '../../utils/trendUtils'
import { useEffect, useState } from 'react'
import { API_BASE } from '../../utils/sentimentUtils'

import '../../styles/Analytics.css'
import '../../styles/SemanticAnalytics.css'

/**
 * @typedef {Object} Distribution
 * @property {number} positive
 * @property {number} neutral
 * @property {number} negative
 */

/**
 * @typedef {Object} SentimentOverTimePoint
 * @property {string} day ISO date string (YYYY-MM-DD)
 * @property {number} avg_sentiment Average sentiment value for that day.
 */

/**
 * @typedef {Object} SentimentByStatusRow
 * @property {string} status Conversation status (e.g. "active", "closed").
 * @property {number} avg_sentiment Average sentiment for conversations in this status.
 * @property {number} conversation_count Number of conversations in this status.
 */

/**
 * @typedef {Object} ConversationSummary
 * @property {string} conversation_id
 * @property {string} [customer_name]
 * @property {string} [status]
 * @property {string} [last_message_datetime] ISO datetime string
 * @property {number} avg_sentiment Average sentiment for the conversation.
 * @property {number} message_count Number of messages analyzed for the conversation.
 */

/**
 * @typedef {Object} SemanticAnalyticsMeta
 * @property {number} days
 * @property {('customer'|'staff'|'ai'|'all')} sender
 * @property {number} max_messages
 * @property {string} model
 * @property {number} conversation_count Unique conversations analysed in the window.
 */

/**
 * @typedef {Object} SemanticAnalyticsResponse
 * @property {SemanticAnalyticsMeta} meta
 * @property {string} computed_at ISO datetime string
 * @property {Distribution} distribution
 * @property {SentimentOverTimePoint[]} sentiment_over_time
 * @property {SentimentByStatusRow[]} sentiment_by_status
 * @property {ConversationSummary[]} most_negative
 * @property {ConversationSummary[]} most_positive
 */

/**
 * Semantic analytics dashboard page.
 *
 * Fetches sentiment analytics from the backend and renders:
 * - filter controls (days, sender)
 * - a KPI summary row
 * - sentiment charts (distribution, over time, by status, top conversations)
 * - raw JSON response (for debugging)
 *
 * Notes on metrics:
 * - "Avg sentiment" is computed as the mean of the backend's daily averages in `sentiment_over_time`.
 *   This matches what users typically expect when they see a trend line.
 * - "Negative rate" is based on message label distribution: negative / totalMessages.
 *
 * @returns {import('react').JSX.Element}
 */
function SemanticAnalytics() {
  /**
   * Values returned by the analytics hook.
   * `days` is nullable to allow the numeric input to be temporarily cleared while editing.
   *
   * @type {{
   *  days: (number|null),
   *  setDays: (v: (number|null)) => void,
   *  sender: 'customer'|'staff'|'ai'|'all',
   *  setSender: (v: string) => void,
   *  data: (SemanticAnalyticsResponse|null|undefined),
   *  loading: boolean,
   *  error: (string|null|undefined),
   *  fetchAnalytics: (method?: string) => void
   * }}
   */
  const { days, setDays, sender, setSender, clinicId, setClinicId, data, loading, error, fetchAnalytics } = useSentimentAnalytics()
  /** @type {Distribution} */
  const distribution = data?.distribution || { positive: 0, neutral: 0, negative: 0 }

  /** Total messages derived from label distribution. */
  const totalMessages = (distribution.positive || 0) + (distribution.neutral || 0) + (distribution.negative || 0)

  /**
   * Daily sentiment points for the trend line.
   * @type {SentimentOverTimePoint[]}
   */
  const overTime = Array.isArray(data?.sentiment_over_time) ? data.sentiment_over_time : []

  /**
   * Average sentiment over the selected window.
   * Computed as the mean of daily averages (unweighted by daily message volume).
   */
  const avgSentiment =
    overTime.length > 0
      ? overTime.reduce((acc, r) => acc + (typeof r.avg_sentiment === 'number' ? r.avg_sentiment : 0), 0) /
        overTime.length
      : 0

  /** Negative message ratio, as a percentage. */
  const negativeRate = totalMessages > 0 ? ((distribution.negative || 0) / totalMessages) * 100 : 0

  /** Unique conversations analysed (provided by backend). */
  const conversationCount = data?.meta?.conversation_count ?? 0

  /**
   * Trend helper:
   * - last7: average of last up to 7 daily averages
   * - delta7: last7 - prev7 (requires >= 14 daily points)
   */
  const trend = computeTrend(data?.sentiment_over_time)

  const [clinics, setClinics] = useState([])
  const [clinicsError, setClinicsError] = useState(null)

  useEffect(() => {
    let ignore = false

    async function loadClinics() {
      setClinicsError(null)
      try {
        const res = await fetch(`${API_BASE}/api/analytics/clinics/`, { credentials: 'include' })
        const body = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(body?.error || 'Failed to load clinics')

        if (!ignore) {
          const list = Array.isArray(body?.clinics) ? body.clinics : []
          setClinics(list)

          if (!clinicId && list.length === 1) setClinicId(list[0].clinic_id)
        }
      } catch (e) {
        if (!ignore) setClinicsError(e?.message || 'Failed to load clinics')
      }
    {clinicsError && (
        <p role="alert" style={{ color: 'crimson', marginTop: 12 }}>
          {clinicsError}
        </p>
      )}
    }

    loadClinics()
    return () => {
      ignore = true
    }
  }, [clinicId, setClinicId])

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

          <label>
          Clinic:{' '}
          <select
            value={clinicId}
            onChange={(e) => setClinicId(e.target.value)}
            disabled={clinics.length <= 1}
          >
            <option value="">
              {clinics.length <= 1 ? 'Current clinic' : 'All clinics'}
            </option>
            {clinics.map((c) => (
              <option key={c.clinic_id} value={c.clinic_id}>
                {c.clinic_name}
              </option>
            ))}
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
              <div className="semantic-kpi-value">{avgSentiment.toFixed(2)}</div>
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