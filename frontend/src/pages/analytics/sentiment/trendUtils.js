function avg(nums) {
  const arr = (nums || []).filter((n) => typeof n === 'number' && !Number.isNaN(n))
  if (arr.length === 0) return null
  return arr.reduce((a, b) => a + b, 0) / arr.length
}

function sortByDay(rows) {
  const arr = Array.isArray(rows) ? rows : []
  return [...arr].sort((a, b) => String(a?.day ?? '').localeCompare(String(b?.day ?? '')))
}

export function computeTrend(sentimentOverTime) {
  const sorted = sortByDay(sentimentOverTime)
  const points = sorted.length

  const last7 = avg(sorted.slice(-7).map((r) => r?.avg_sentiment))
  const prev7 = points >= 14 ? avg(sorted.slice(-14, -7).map((r) => r?.avg_sentiment)) : null
  const delta7 = last7 != null && prev7 != null ? last7 - prev7 : null

  return { last7, prev7, delta7, points }
}