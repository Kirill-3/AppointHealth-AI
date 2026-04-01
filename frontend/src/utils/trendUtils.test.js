import { describe, expect, it } from 'vitest'
import { computeTrend } from './trendUtils'

describe('trendUtils', () => {
  it('returns null metrics and points=0 for null/undefined/empty input', () => {
    expect(computeTrend(null)).toEqual({ last7: null, prev7: null, delta7: null, points: 0 })
    expect(computeTrend(undefined)).toEqual({ last7: null, prev7: null, delta7: null, points: 0 })
    expect(computeTrend([])).toEqual({ last7: null, prev7: null, delta7: null, points: 0 })
  })

  it('computes last7 over fewer than 7 points and leaves prev7/delta7 null', () => {
    const series = [
      { day: '2026-01-01', avg_sentiment: 0.0 },
      { day: '2026-01-02', avg_sentiment: 1.0 },
      { day: '2026-01-03', avg_sentiment: -1.0 },
      { day: '2026-01-04', avg_sentiment: 0.5 },
    ]

    const t = computeTrend(series)
    expect(t.points).toBe(4)
    expect(t.last7).toBeCloseTo((0.0 + 1.0 + -1.0 + 0.5) / 4, 10)
    expect(t.prev7).toBeNull()
    expect(t.delta7).toBeNull()
  })

  it('sorts by day ascending before computing windows', () => {
    const series = [
      { day: '2026-01-03', avg_sentiment: 0.3 },
      { day: '2026-01-01', avg_sentiment: 0.1 },
      { day: '2026-01-02', avg_sentiment: 0.2 },
    ]

    const t = computeTrend(series)
    expect(t.points).toBe(3)
    expect(t.last7).toBeCloseTo((0.1 + 0.2 + 0.3) / 3, 10)
  })

  it('computes prev7 and delta7 only when there are at least 14 points', () => {
    const series = Array.from({ length: 14 }, (_, i) => ({
      day: `2026-01-${String(i + 1).padStart(2, '0')}`,
      avg_sentiment: i < 7 ? 0 : 0.5,
    }))

    const t = computeTrend(series)
    expect(t.points).toBe(14)
    expect(t.last7).toBeCloseTo(0.5, 10)
    expect(t.prev7).toBeCloseTo(0.0, 10)
    expect(t.delta7).toBeCloseTo(0.5, 10)
  })

  it('filters out non-numbers/NaN when averaging', () => {
    const series = [
      { day: '2026-01-01', avg_sentiment: 0.2 },
      { day: '2026-01-02', avg_sentiment: Number.NaN },
      { day: '2026-01-03', avg_sentiment: /** @type {any} */ ('0.4') },
      { day: '2026-01-04', avg_sentiment: 0.6 },
    ]

    const t = computeTrend(series)
    expect(t.points).toBe(4)
    // avg() should only include 0.2 and 0.6 => 0.4
    expect(t.last7).toBeCloseTo(0.4, 10)
    expect(t.prev7).toBeNull()
    expect(t.delta7).toBeNull()
  })

  it('returns last7=null when the last window has no valid numeric values', () => {
    const series = [
      { day: '2026-01-01', avg_sentiment: /** @type {any} */ ('bad') },
      { day: '2026-01-02', avg_sentiment: Number.NaN },
    ]

    const t = computeTrend(series)
    expect(t.points).toBe(2)
    expect(t.last7).toBeNull()
    expect(t.prev7).toBeNull()
    expect(t.delta7).toBeNull()
  })
})