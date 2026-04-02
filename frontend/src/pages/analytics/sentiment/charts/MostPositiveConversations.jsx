import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { SENTIMENT_COLORS, formatSentiment } from '../../../../utils/sentimentUtils'
import '../../../../styles/Analytics.css'
import '../../../../styles/SemanticAnalytics.css'

/**
 * Bar chart: conversations with the highest average sentiment.
 *
 * Expects `conversations` in the shape of:
 * [{ conversation_id: string, customer_name?: string, avg_sentiment: number, ... }, ...]
 *
 * Notes:
 * - Labels use customer_name when available; otherwise a short conversation_id prefix.
 * - Missing/invalid avg_sentiment values are coerced to 0 for charting.
 * - X axis is constrained to [-1, 1] to match the sentiment scoring range.
 *
 * @param {{ conversations: Array<{conversation_id?: string, customer_name?: string, avg_sentiment?: number}> | null | undefined }} props
 * @returns {import('react').JSX.Element}
 */
function MostPositiveConversations({ conversations }) {
  /**
   * Normalized, safe chart data (always numeric avg_sentiment).
   * @type {{name: string, avg_sentiment: number}[]}
   */
  const data = (conversations || []).map((x) => ({
    name: x.customer_name || x.conversation_id?.slice?.(0, 8) || 'Unknown',
    avg_sentiment: typeof x.avg_sentiment === 'number' ? x.avg_sentiment : 0,
  }))

  return (
    <div className="analytics-card">
      <h2 className="analytics-card-title">Most positive conversations</h2>

      <div className="analytics-chart">
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ left: 16, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" domain={[-1, 1]} />
            <YAxis type="category" dataKey="name" width={110} />

            <Tooltip
              formatter={(value, name) => {
                if (name === 'avg_sentiment') return [formatSentiment(value), 'Avg sentiment']
                return [value, name]
              }}
              labelFormatter={() => ''}
            />

            <Bar dataKey="avg_sentiment" fill={SENTIMENT_COLORS.positive} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default MostPositiveConversations