import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { formatSentiment } from '../sentimentUtils'

function SentimentOverTime({ series }) {
  const data = (series || []).map((x) => ({
    day: x.day,
    avg_sentiment: typeof x.avg_sentiment === 'number' ? x.avg_sentiment : 0,
  }))

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12 }}>
      <h2 style={{ marginTop: 0, fontSize: 16 }}>Average sentiment over time</h2>
      <div style={{ width: '100%', height: 260 }}>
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