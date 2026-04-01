import React from 'react'
import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import SemanticAnalytics from './SemanticAnalytics'

vi.mock('../../hooks/useSentimentAnalytics', () => ({
  useSentimentAnalytics: vi.fn(),
}))

vi.mock('./sentiment/charts/SentimentDistribution', () => ({
  default: ({ distribution }) => (
    <div data-testid="chart-distribution">{distribution ? JSON.stringify(distribution) : 'null'}</div>
  ),
}))
vi.mock('./sentiment/charts/SentimentOverTime', () => ({
  default: ({ series }) => <div data-testid="chart-overtime">{Array.isArray(series) ? series.length : 'null'}</div>,
}))
vi.mock('./sentiment/charts/SentimentByStatus', () => ({
  default: ({ rows }) => <div data-testid="chart-bystatus">{Array.isArray(rows) ? rows.length : 'null'}</div>,
}))
vi.mock('./sentiment/charts/MostNegativeConversations', () => ({
  default: ({ conversations }) => (
    <div data-testid="chart-mostnegative">{Array.isArray(conversations) ? conversations.length : 'null'}</div>
  ),
}))
vi.mock('./sentiment/charts/MostPositiveConversations', () => ({
  default: ({ conversations }) => (
    <div data-testid="chart-mostpositive">{Array.isArray(conversations) ? conversations.length : 'null'}</div>
  ),
}))

import { useSentimentAnalytics } from '../../hooks/useSentimentAnalytics'

function mockHookReturn(overrides = {}) {
  return {
    days: 14,
    setDays: vi.fn(),
    sender: 'customer',
    setSender: vi.fn(),
    data: null,
    loading: false,
    error: null,
    fetchAnalytics: vi.fn(),
    ...overrides,
  }
}

describe('SemanticAnalytics page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders title and controls', () => {
    useSentimentAnalytics.mockReturnValue(mockHookReturn())
    render(<SemanticAnalytics />)

    expect(screen.getByRole('heading', { name: 'Semantic Analytics' })).toBeInTheDocument()
    expect(screen.getByLabelText(/Days:/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Sender:/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Refresh/i })).toBeInTheDocument()
  })

  it('shows loading message when loading and no data', () => {
    useSentimentAnalytics.mockReturnValue(mockHookReturn({ loading: true, data: null }))
    render(<SemanticAnalytics />)

    expect(screen.getByText('Loading…')).toBeInTheDocument()
  })

  it('shows error message when error is present', () => {
    useSentimentAnalytics.mockReturnValue(mockHookReturn({ error: 'Boom' }))
    render(<SemanticAnalytics />)

    expect(screen.getByRole('alert')).toHaveTextContent('Boom')
  })

  it('renders KPIs computed from data (messages, avg sentiment, negative rate, trend placeholders)', () => {
    useSentimentAnalytics.mockReturnValue(
      mockHookReturn({
        data: {
          meta: { model: 'm', conversation_count: 2 },
          computed_at: '2026-03-28T00:00:00Z',
          distribution: { positive: 2, neutral: 3, negative: 5 },
          sentiment_over_time: [
            { day: '2026-03-27', avg_sentiment: 0.2 },
            { day: '2026-03-28', avg_sentiment: 0.4 },
          ],
          sentiment_by_status: [{ status: 'active', avg_sentiment: 0.1, conversation_count: 2 }],
          most_negative: [],
          most_positive: [],
        },
      }),
    )

    render(<SemanticAnalytics />)

    expect(screen.getByText('Messages analyzed').parentElement).toHaveTextContent('10')

    expect(screen.getByText('Conversations analysed').parentElement).toHaveTextContent('2')

    expect(screen.getByText('Avg sentiment').parentElement).toHaveTextContent('0.30')

    expect(screen.getByText('Negative rate').parentElement).toHaveTextContent('50%')

    expect(screen.getByText('Trend vs prev 7 days').parentElement).toHaveTextContent('—')
  })

  it('wires refresh button to fetchAnalytics(POST) and disables while loading', () => {
    const fetchAnalytics = vi.fn()
    useSentimentAnalytics.mockReturnValue(mockHookReturn({ fetchAnalytics, loading: false }))

    render(<SemanticAnalytics />)

    const btn = screen.getByRole('button', { name: 'Refresh' })
    fireEvent.click(btn)
    expect(fetchAnalytics).toHaveBeenCalledWith('POST')

    useSentimentAnalytics.mockReturnValue(mockHookReturn({ fetchAnalytics, loading: true }))
    render(<SemanticAnalytics />)
    const btn2 = screen.getAllByRole('button').find((b) => b.textContent?.includes('Refreshing'))
    expect(btn2).toBeDisabled()
  })

  it('passes props to all chart components', () => {
    useSentimentAnalytics.mockReturnValue(
      mockHookReturn({
        data: {
          meta: { model: 'm', conversation_count: 1 },
          computed_at: '2026-03-28T00:00:00Z',
          distribution: { positive: 1, neutral: 0, negative: 0 },
          sentiment_over_time: [{ day: '2026-03-28', avg_sentiment: 0.2 }],
          sentiment_by_status: [{ status: 'closed', avg_sentiment: -0.1, conversation_count: 1 }],
          most_negative: [{ conversation_id: 'c1', avg_sentiment: -0.5, message_count: 3 }],
          most_positive: [{ conversation_id: 'c2', avg_sentiment: 0.9, message_count: 5 }],
        },
      }),
    )

    render(<SemanticAnalytics />)

    expect(screen.getByTestId('chart-distribution')).toBeInTheDocument()
    expect(screen.getByTestId('chart-overtime')).toHaveTextContent('1')
    expect(screen.getByTestId('chart-bystatus')).toHaveTextContent('1')
    expect(screen.getByTestId('chart-mostnegative')).toHaveTextContent('1')
    expect(screen.getByTestId('chart-mostpositive')).toHaveTextContent('1')
  })

  it('uses a safe fallback when distribution is missing (guards messages analyzed)', () => {
    useSentimentAnalytics.mockReturnValue(
      mockHookReturn({
        data: {
          meta: { model: 'm', conversation_count: 0 },
          computed_at: '2026-03-28T00:00:00Z',
          sentiment_over_time: [],
          sentiment_by_status: [],
          most_negative: [],
          most_positive: [],
        },
      }),
    )

    render(<SemanticAnalytics />)

    expect(screen.getByText('Messages analyzed').parentElement).toHaveTextContent('0')
  })
})