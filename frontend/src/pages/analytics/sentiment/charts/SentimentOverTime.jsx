import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { formatSentiment } from '../../../../utils/sentimentUtils'
import '../../../../styles/Analytics.css'
import '../../../../styles/SemanticAnalytics.css'

/**
 * Line chart: average sentiment over time (by day).
 *
 * Expects `series` in the shape of:
 * [{ day: 'YYYY-MM-DD', avg_sentiment: number }, ...]
 *
 * Notes:
 * - Missing/invalid avg_sentiment values are coerced to 0 for charting.
 * - Y axis is constrained to [-1, 1] to match the sentiment scoring range.
 *
 * @param {{ series: Array<{day: string, avg_sentiment: number}> | null | undefined }} props
 * @returns {import('react').JSX.Element}
 */
function SentimentOverTime({ series }) {
  /**
   * Normalized, safe chart data (always numeric avg_sentiment).
   * @type {{day: string, avg_sentiment: number}[]}
   */
  const data = (series || []).map((x) => ({
    day: x.day,
    avg_sentiment: typeof x.avg_sentiment === 'number' ? x.avg_sentiment : 0,
  }))

  return (
    <div className="analytics-card">
      <h2 className="analytics-card-title">Average sentiment over time</h2>
      <div className="analytics-chart">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="day" />
            <YAxis domain={[-1, 1]} />
            <Tooltip
              formatter={(value, name) => {
                if (name === 'avg_sentiment') return [formatSentiment(value), 'Avg sentiment']
                return [value, name]
              }}
              labelFormatter={() => ''}
            />
            <Line type="monotone" dataKey="avg_sentiment" stroke="#1976d2" strokeWidth={2} dot />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="analytics-muted">Range is mapped to [-1, 1] (negative → neutral → positive).</p>
    </div>
  )
}

export default SentimentOverTime