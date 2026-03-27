import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { formatSentiment } from '../sentimentUtils'
import '../../../../styles/Analytics.css'
import '../../../../styles/SemanticAnalytics.css'

function SentimentByStatus({ rows }) {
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
        Average is computed from per-conversation averages (not per-message).
      </p>
    </div>
  )
}

export default SentimentByStatus