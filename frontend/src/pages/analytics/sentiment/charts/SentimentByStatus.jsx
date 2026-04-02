import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { formatSentiment } from '../../../../utils/sentimentUtils'
import '../../../../styles/Analytics.css'
import '../../../../styles/SemanticAnalytics.css'

/**
 * @typedef {Object} SentimentByStatusRow
 * @property {string} status Conversation status (e.g. "active", "closed").
 * @property {number} avg_sentiment Average sentiment for conversations in this status.
 * @property {number} conversation_count Number of conversations in this status.
 */

/**
 * @typedef {Object} SentimentByStatusChartDatum
 * @property {string} status
 * @property {number} avg_sentiment
 * @property {number} conversation_count
 */

/**
 * Chart: avg sentiment by conversation status.
 *
 * Renders a bar chart showing average sentiment score grouped by conversation status.
 *
 * Expects `rows` in the shape of:
 * [{ status: string, avg_sentiment: number, conversation_count: number }]
 *
 * Notes:
 * - Missing/invalid numeric values default to 0.
 * - Y-axis is constrained to [-1, 1] to match the sentiment scale.
 *
 * @param {{ rows: SentimentByStatusRow[] | null | undefined }} props
 * @returns {import('react').JSX.Element}
 */
function SentimentByStatus({ rows }) {
  /**
   * Recharts-friendly data array.
   * @type {SentimentByStatusChartDatum[]}
   */
  const data = (rows || []).map((r) => ({
    status: r.status,
    avg_sentiment: typeof r.avg_sentiment === 'number' ? r.avg_sentiment : 0,
    conversation_count: r.conversation_count ?? 0,
  }))

  return (
    <div className="analytics-card">
      <h2 className="analytics-card-title">Sentiment by conversation status</h2>
      <div style={{ width: '100%', height: 260 }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="status" />
            <YAxis domain={[-1, 1]} />
            <Tooltip
              formatter={(value, name) => {
                if (name === 'avg_sentiment') return [formatSentiment(value), 'Avg sentiment']
                if (name === 'conversation_count') return [value, 'Conversations']
                return [value, name]
              }}
            />
            <Bar dataKey="avg_sentiment" fill="#1976d2" />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p style={{ marginBottom: 0, color: '#555', fontSize: 12 }}>
        Average is calculated from per-conversation averages (not per-message).
      </p>
    </div>
  )
}

export default SentimentByStatus