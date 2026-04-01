import { render, screen } from '@testing-library/react'
import LeadsPanel from './LeadsPanel'

function makeLead(id, name = 'Bob') {
  return {
    lead_id: id,
    customer_name: name,
    qualifying_detail: 'Interested in whitening',
    preferred_contact_datetime: '2026-04-01T10:00:00.000Z',
  }
}

describe('LeadsPanel', () => {
  test('renders empty state', () => {
    render(<LeadsPanel totalCount={0} items={[]} onViewAll={() => {}} />)
    expect(screen.getByText(/No new leads right now/i)).toBeInTheDocument()
  })

  test('renders "+ N more" when truncated', () => {
    render(<LeadsPanel totalCount={5} items={[makeLead(1), makeLead(2)]} onViewAll={() => {}} />)
    expect(screen.getByRole('button', { name: /View 3 more leads/i })).toBeInTheDocument()
  })

  test('renders lead rows', () => {
    render(<LeadsPanel totalCount={1} items={[makeLead(1, 'Charlie')]} onViewAll={() => {}} />)
    expect(screen.getByText('Charlie')).toBeInTheDocument()
    expect(screen.getByText(/Interested in whitening/i)).toBeInTheDocument()
  })
})