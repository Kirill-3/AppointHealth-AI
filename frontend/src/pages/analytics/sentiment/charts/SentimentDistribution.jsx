import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'
import { SENTIMENT_COLORS, toDistributionData } from '../sentimentUtils'
import '../../../../styles/Analytics.css'

function SentimentDistribution({ distribution }) {
  const data = toDistributionData(distribution)

  return (
    <div className="analytics-card">
      <h2 className="analytics-card-title">Sentiment distribution</h2>
      <div className="analytics-chart">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={SENTIMENT_COLORS[entry.name] || '#8884d8'} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default SentimentDistribution