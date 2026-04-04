import { render, screen } from '@testing-library/react'
import Dashboard from './Dashboard'

vi.mock('react-router', () => ({
  useNavigate: () => vi.fn(),
}))

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(() => ({ logout: vi.fn() })),
}))

vi.mock('../hooks/useConversationsOverview', () => ({
  useConversationsOverview: () => ({
    loading: false,
    error: null,
    starredSet: new Set(),
    toggleStar: vi.fn(),
    activeConversations: [{ conversation_id: 1 }],
    topActive: [
      {
        conversation_id: 1,
        customer_name: 'Alice',
        last_message_datetime: '2026-04-01T10:00:00.000Z',
      },
    ],
  }),
}))

vi.mock('../hooks/useLeadsList', () => ({
  useLeadsList: () => ({
    leads: [
      {
        lead_id: 1,
        customer_name: 'Bob',
        qualifying_detail: 'Checkup',
        preferred_contact_datetime: '2026-04-01T12:00:00.000Z',
      },
    ],
    loading: false,
    error: null,
  }),
}))

vi.mock('../hooks/useGeneralAnalytics', () => ({
  useGeneralAnalytics: ({ offsetDays }) => {
    if (offsetDays === 1) {
      return {
        stats: {
          total_conversations: 8,
          total_appointments: 2,
          total_revenue: 50,
          converted_conversations: 1,
          conversion_rate: 12.5,
        },
        loading: false,
        error: null,
      }
    }

    return {
      stats: {
        total_conversations: 10,
        total_appointments: 3,
        total_revenue: 100,
        converted_conversations: 2,
        conversion_rate: 20.0,
      },
      loading: false,
      error: null,
    }
  },
}))

describe('Dashboard', () => {
  test('renders KPIs and panels', () => {
    render(<Dashboard />)

    expect(screen.getByText(/Today’s summary/i)).toBeInTheDocument()
    expect(screen.getByText('New conversations')).toBeInTheDocument()
    expect(screen.getByText('Appointments booked')).toBeInTheDocument()
    expect(screen.getByText('Revenue')).toBeInTheDocument()
    expect(screen.getByText('Conversion rate')).toBeInTheDocument()

    expect(screen.getByText('+25.0%')).toBeInTheDocument()
    expect(screen.getByText('+60.0pp')).toBeInTheDocument()

    expect(screen.getByText(/Active conversations/i)).toBeInTheDocument()
    expect(screen.getByText(/Leads/i)).toBeInTheDocument()
    expect(screen.getByText('Bob')).toBeInTheDocument()
  })
})