import { render, screen } from '@testing-library/react'
import KpiDelta from './KpiDelta'

describe('KpiDelta', () => {
  test('renders null for null/undefined/non-numeric', () => {
    const { container: c1 } = render(<KpiDelta value={null} />)
    expect(c1).toBeEmptyDOMElement()

    const { container: c2 } = render(<KpiDelta value={undefined} />)
    expect(c2).toBeEmptyDOMElement()

    const { container: c3 } = render(<KpiDelta value={'nope'} />)
    expect(c3).toBeEmptyDOMElement()
  })

  test('renders positive with plus sign and up class', () => {
    render(<KpiDelta value={12.34} />)
    const el = screen.getByText('+12.3%')
    expect(el).toHaveClass('dashboard-delta--up')
  })

  test('renders negative with down class', () => {
    render(<KpiDelta value={-4} />)
    const el = screen.getByText('-4.0%')
    expect(el).toHaveClass('dashboard-delta--down')
  })

  test('renders pp suffix', () => {
    render(<KpiDelta value={2.06} suffix="pp" />)
    expect(screen.getByText('+2.1pp')).toBeInTheDocument()
  })
})