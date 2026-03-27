import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { SENTIMENT_COLORS, formatSentiment } from '../sentimentUtils'

import '../../../../styles/Analytics.css'
import '../../../../styles/SemanticAnalytics.css'

function MostNegativeConversations({ conversations }) {
  const data = (conversations || []).map((x) => ({
    name: x.customer_name || x.conversation_id?.slice?.(0, 8) || 'Unknown',
    avg_sentiment: typeof x.avg_sentiment === 'number' ? x.avg_sentiment : 0,
  }))

  return (
    <div className="analytics-card">
      <h2 className="analytics-card-title">Most negative conversations</h2>
      <div style={{ width: '100%', height: 260 }}>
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
            <Bar dataKey="avg_sentiment" fill={SENTIMENT_COLORS.negative} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default MostNegativeConversations