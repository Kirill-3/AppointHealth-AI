import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts'
import { SENTIMENT_COLORS, toDistributionData } from '../../../../utils/sentimentUtils'
import '../../../../styles/Analytics.css'

/**
 * Pie chart: sentiment label distribution (positive/neutral/negative).
 *
 * Expects `distribution` in the shape of:
 * { positive: number, neutral: number, negative: number }
 *
 * Notes:
 * - Values default to 0 when missing.
 * - Colors come from SENTIMENT_COLORS to keep a consistent palette.
 *
 * @param {{ distribution: {positive?: number, neutral?: number, negative?: number} | null | undefined }} props
 * @returns {import('react').JSX.Element}
 */
function SentimentDistribution({ distribution }) {
  /**
   * Recharts-friendly data array.
   * @type {{name: 'positive'|'neutral'|'negative', value: number}[]}
   */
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