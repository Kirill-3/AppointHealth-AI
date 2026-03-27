import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { formatSentiment } from '../sentimentUtils'
import '../../../../styles/Analytics.css'
import '../../../../styles/SemanticAnalytics.css'

function SentimentOverTime({ series }) {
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
  )
}

export default SentimentOverTime