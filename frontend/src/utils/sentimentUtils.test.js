import { describe, expect, it } from 'vitest'
import { formatSentiment, toDistributionData } from './sentimentUtils'

describe('sentimentUtils', () => {
  describe('formatSentiment', () => {
    it('returns empty string for non-numbers and NaN', () => {
      expect(formatSentiment(undefined)).toBe('')
      expect(formatSentiment(null)).toBe('')
      expect(formatSentiment('0.5')).toBe('')
      expect(formatSentiment(Number.NaN)).toBe('')
    })

    it('formats numbers to exactly 2 decimal places', () => {
      expect(formatSentiment(0)).toBe('0.00')
      expect(formatSentiment(0.1234)).toBe('0.12')
      expect(formatSentiment(-0.9876)).toBe('-0.99')
      expect(formatSentiment(1)).toBe('1.00')
    })
  })

  describe('toDistributionData', () => {
    it('returns a stable 3-entry array with 0 defaults when input is null/undefined', () => {
      expect(toDistributionData(null)).toEqual([
        { name: 'positive', value: 0 },
        { name: 'neutral', value: 0 },
        { name: 'negative', value: 0 },
      ])

      expect(toDistributionData(undefined)).toEqual([
        { name: 'positive', value: 0 },
        { name: 'neutral', value: 0 },
        { name: 'negative', value: 0 },
      ])
    })

    it('preserves provided numeric values and fills missing keys with 0', () => {
      expect(toDistributionData({ positive: 3 })).toEqual([
        { name: 'positive', value: 3 },
        { name: 'neutral', value: 0 },
        { name: 'negative', value: 0 },
      ])

      expect(toDistributionData({ positive: 1, neutral: 2, negative: 3 })).toEqual([
        { name: 'positive', value: 1 },
        { name: 'neutral', value: 2 },
        { name: 'negative', value: 3 },
      ])
    })

    it('does not coerce non-number types', () => {
      expect(toDistributionData({ positive: '5', neutral: NaN, negative: null })).toEqual([
        { name: 'positive', value: '5' },
        { name: 'neutral', value: NaN },
        { name: 'negative', value: 0 },
      ])
    })
  })
})