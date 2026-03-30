/**
 * Sentiment analytics shared utilities.
 *
 * Kept in a small module so chart components + the page can reuse:
 * - API base URL
 * - color palette (black/grey/white friendly)
 * - formatting helpers
 * - data-shaping helpers for charts
 */

/** Base URL for the backend API (dev). */
export const API_BASE = 'http://localhost:8000'

/**
 * Consistent sentiment colors for charts.
 * @type {{ positive: string, neutral: string, negative: string }}
 */
export const SENTIMENT_COLORS = {
  positive: '#2e7d32',
  neutral: '#757575',
  negative: '#c62828',
}

/**
 * Format a sentiment score for display.
 *
 * @param {unknown} v
 * @returns {string} The formatted number with 2 decimals, or an empty string if invalid.
 */
export function formatSentiment(v) {
  if (typeof v !== 'number' || Number.isNaN(v)) return ''
  return v.toFixed(2)
}

/**
 * Convert a sentiment distribution object into a Recharts-friendly array.
 *
 * @param {{positive?: number, neutral?: number, negative?: number}|null|undefined} distribution
 * @returns {{name: 'positive'|'neutral'|'negative', value: number}[]}
 */
export function toDistributionData(distribution) {
  const d = distribution || {}
  return [
    { name: 'positive', value: d.positive ?? 0 },
    { name: 'neutral', value: d.neutral ?? 0 },
    { name: 'negative', value: d.negative ?? 0 },
  ]
}