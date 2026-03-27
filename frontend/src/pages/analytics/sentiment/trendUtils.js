/**
 * @typedef {Object} SentimentOverTimePoint
 * @property {string} day ISO date string (YYYY-MM-DD).
 * @property {number} avg_sentiment Daily average sentiment for that day.
 */

/**
 * Calculate the arithmetic mean of an array of numbers.
 *
 * - Filters out non-numbers and NaN
 * - Returns null if there are no valid numeric values
 *
 * @param {unknown[]|null|undefined} nums
 * @returns {number|null}
 */
function avg(nums) {
  const arr = (nums || []).filter((n) => typeof n === 'number' && !Number.isNaN(n))
  if (arr.length === 0) return null
  return arr.reduce((a, b) => a + b, 0) / arr.length
}

/**
 * Sort daily sentiment rows by day (ascending).
 *
 * Assumes `day` is an ISO date string "YYYY-MM-DD", which sorts correctly lexicographically.
 *
 * @param {SentimentOverTimePoint[]|unknown|null|undefined} rows
 * @returns {SentimentOverTimePoint[]}
 */
function sortByDay(rows) {
  const arr = Array.isArray(rows) ? rows : []
  return [...arr].sort((a, b) => String(a?.day ?? '').localeCompare(String(b?.day ?? '')))
}

/**
 * Compute trend metrics from a `sentiment_over_time` series.
 *
 * Definitions:
 * - `last7`: average of the last up to 7 daily average sentiment values available
 * - `prev7`: average of the 7 daily values immediately before `last7` (requires >= 14 points)
 * - `delta7`: `last7 - prev7` (requires >= 14 points)
 * - `points`: number of daily points available in the series
 *
 * Notes:
 * - This trend is based on *daily averages*, not weighted by daily message volume.
 * - If the series has gaps (days without messages), those days simply won't appear; calculations
 *   are performed over the available points.
 *
 * @param {SentimentOverTimePoint[]|null|undefined} sentimentOverTime
 * @returns {{ last7: number|null, prev7: number|null, delta7: number|null, points: number }}
 */
export function computeTrend(sentimentOverTime) {
  const sorted = sortByDay(sentimentOverTime)
  const points = sorted.length

  const last7 = avg(sorted.slice(-7).map((r) => r?.avg_sentiment))
  const prev7 = points >= 14 ? avg(sorted.slice(-14, -7).map((r) => r?.avg_sentiment)) : null
  const delta7 = last7 != null && prev7 != null ? last7 - prev7 : null

  return { last7, prev7, delta7, points }
}