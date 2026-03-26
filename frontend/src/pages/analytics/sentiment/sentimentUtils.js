export const API_BASE = 'http://localhost:8000'

export const SENTIMENT_COLORS = {
  positive: '#2e7d32',
  neutral: '#757575',
  negative: '#c62828',
}

export function formatSentiment(v) {
  if (typeof v !== 'number' || Number.isNaN(v)) return ''
  return v.toFixed(2)
}

export function toDistributionData(distribution) {
  const d = distribution || {}
  return [
    { name: 'positive', value: d.positive ?? 0 },
    { name: 'neutral', value: d.neutral ?? 0 },
    { name: 'negative', value: d.negative ?? 0 },
  ]
}