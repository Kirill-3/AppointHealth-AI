import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { SENTIMENT_COLORS, formatSentiment } from '../sentimentUtils'

function MostNegativeConversations({ conversations }) {
  const data = (conversations || []).map((x) => ({
    name: x.customer_name || x.conversation_id?.slice?.(0, 8) || 'Unknown',
    avg_sentiment: typeof x.avg_sentiment === 'number' ? x.avg_sentiment : 0,
  }))

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
      <h2 style={{ marginTop: 0, fontSize: 16 }}>Most negative conversations</h2>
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