import React from 'react'
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { useSentimentAnalytics } from './useSentimentAnalytics'

function HookProbe() {
  const { days, sender, data, loading, error, fetchAnalytics, setDays, setSender } = useSentimentAnalytics()

  return (
    <div>
      <div data-testid="days">{String(days)}</div>
      <div data-testid="sender">{String(sender)}</div>
      <div data-testid="loading">{String(loading)}</div>
      <div data-testid="error">{error ?? ''}</div>
      <div data-testid="data">{data ? JSON.stringify(data) : ''}</div>

      <button type="button" onClick={() => fetchAnalytics('GET')}>
        refetch-get
      </button>
      <button type="button" onClick={() => fetchAnalytics('POST')}>
        refetch-post
      </button>
      <button type="button" onClick={() => setDays(30)}>
        set-days-30
      </button>
      <button type="button" onClick={() => setSender('all')}>
        set-sender-all
      </button>
    </div>
  )
}

const okBody = {
  meta: { days: 14, sender: 'customer', max_messages: 500, model: 'test-model', conversation_count: 1 },
  computed_at: '2026-03-28T00:00:00Z',
  distribution: { positive: 1, neutral: 2, negative: 3 },
  sentiment_over_time: [{ day: '2026-03-28', avg_sentiment: 0.2 }],
  sentiment_by_status: [{ status: 'active', avg_sentiment: 0.1, conversation_count: 1 }],
  most_negative: [],
  most_positive: [],
}

describe('useSentimentAnalytics', () => {
  /** @type {ReturnType<typeof vi.spyOn>} */
  let fetchSpy

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, 'fetch')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('fetches on mount (GET) with the default query (days=14, sender=customer)', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => okBody,
    })

    render(<HookProbe />)

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1))

    const [url, init] = fetchSpy.mock.calls[0]
    expect(String(url)).toContain('/api/analytics/sentiment/?')
    expect(String(url)).toContain('days=14')
    expect(String(url)).toContain('sender=customer')
    expect(init).toMatchObject({ method: 'GET', credentials: 'include' })

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))
    expect(screen.getByTestId('error').textContent).toBe('')
    expect(screen.getByTestId('data').textContent).toContain('"computed_at"')
  })

  it('sets error when response is not ok (uses body.error if present)', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Nope' }),
    })

    render(<HookProbe />)

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))
    expect(screen.getByTestId('error').textContent).toBe('Nope')
  })

  it('handles non-JSON responses by falling back to a generic error message', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: false,
      json: async () => {
        throw new Error('bad json')
      },
    })

    render(<HookProbe />)

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))
    expect(screen.getByTestId('error').textContent).toBe('Failed to load sentiment analytics')
  })

  it('POST refresh uses /refresh/ endpoint', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => okBody,
    })

    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => okBody,
    })

    render(<HookProbe />)

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1))

    screen.getByText('refetch-post').click()

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2))
    const [url, init] = fetchSpy.mock.calls[1]
    expect(String(url)).toContain('/api/analytics/sentiment/refresh/?')
    expect(init).toMatchObject({ method: 'POST', credentials: 'include' })
  })

  it('changing days/sender triggers a new GET with updated query', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => okBody,
    })

    fetchSpy.mockResolvedValueOnce({
      ok: true,
      json: async () => okBody,
    })

    render(<HookProbe />)

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1))

    screen.getByText('set-days-30').click()
    screen.getByText('set-sender-all').click()

    await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2))
    const [url] = fetchSpy.mock.calls[1]
    expect(String(url)).toContain('/api/analytics/sentiment/?')
    expect(String(url)).toContain('days=30')
    expect(String(url)).toContain('sender=all')
  })

  it('sets loading true during fetch and false after completion', async () => {
    let resolveFetch
    fetchSpy.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve
        }),
    )

    render(<HookProbe />)

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('true'))

    resolveFetch({
      ok: true,
      json: async () => okBody,
    })

    await waitFor(() => expect(screen.getByTestId('loading').textContent).toBe('false'))
  })
})