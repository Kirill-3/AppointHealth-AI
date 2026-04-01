import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

import { useConversationsOverview } from '../hooks/useConversationsOverview'
import ActiveConversationsPanel from '../components/ActiveConversationsPanel'
import { useGeneralAnalytics } from '../hooks/useGeneralAnalytics'
import { useLeadsList } from '../hooks/useLeadsList'
import LeadsPanel from '../components/LeadsPanel'

const MAX_LEADS_PREVIEW = 5
const MAX_ACTIVE_PREVIEW = 5

function Dashboard() {
  const navigate = useNavigate()
  const { logout } = useAuth()

  const {
    loading,
    error,
    starredSet,
    toggleStar,
    activeConversations,
    topActive,
  } = useConversationsOverview({ logout, topN: MAX_ACTIVE_PREVIEW })

  const {
    stats: todaysStats,
    loading: todaysLoading,
    error: todaysError,
  } = useGeneralAnalytics({ days: 1, enabled: true })

  const {
    leads,
    loading: leadsLoading,
    error: leadsError,
  } = useLeadsList({ logout, enabled: true })

  const topLeads = leads.slice(0, MAX_LEADS_PREVIEW)

  if (loading) return <p>Loading...</p>

  if (error) {
    return (
      <div>
        <h1>Dashboard</h1>
        <p role="alert">{error}</p>
      </div>
    )
  }

  return (
    <div>
      <h1>Dashboard</h1>

      <section aria-labelledby="todays-summary-heading">
        <h2 id="todays-summary-heading">Today’s summary (last 24 hours)</h2>

        {todaysLoading ? (
          <p>Loading today’s analytics…</p>
        ) : todaysError ? (
          <p role="alert">{todaysError}</p>
        ) : !todaysStats ? (
          <p>No analytics available.</p>
        ) : (
          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <div style={{ border: '1px solid #000', borderRadius: 4, padding: 12 }}>
              <dt style={{ fontWeight: 700 }}>New conversations</dt>
              <dd style={{ margin: 0, fontSize: '1.25rem' }}>{todaysStats.total_conversations}</dd>
            </div>

            <div style={{ border: '1px solid #000', borderRadius: 4, padding: 12 }}>
              <dt style={{ fontWeight: 700 }}>Appointments booked</dt>
              <dd style={{ margin: 0, fontSize: '1.25rem' }}>{todaysStats.total_appointments}</dd>
            </div>

            <div style={{ border: '1px solid #000', borderRadius: 4, padding: 12 }}>
              <dt style={{ fontWeight: 700 }}>Revenue</dt>
              <dd style={{ margin: 0, fontSize: '1.25rem' }}>
                £{Number(todaysStats.total_revenue || 0).toFixed(2)}
              </dd>
            </div>

            <div style={{ border: '1px solid #000', borderRadius: 4, padding: 12 }}>
              <dt style={{ fontWeight: 700 }}>Conversion rate</dt>
              <dd style={{ margin: 0, fontSize: '1.25rem' }}>
                {todaysStats.conversion_rate}%
              </dd>
              <dd style={{ margin: 0, opacity: 0.8 }}>
                {todaysStats.converted_conversations} of {todaysStats.total_conversations} converted
              </dd>
            </div>
          </dl>
        )}
      </section>

      <hr />

      <ActiveConversationsPanel
        totalCount={activeConversations.length}
        items={topActive}
        starredSet={starredSet}
        onToggleStar={toggleStar}
        onViewAll={() => navigate('/conversations')}
        onOpenConversation={(id) => navigate(`/conversations/conversations/${id}`)}
      />

      <hr />

      <section aria-labelledby="leads-summary-heading">
        {leadsLoading ? (
          <p>Loading leads…</p>
        ) : leadsError ? (
          <p role="alert">{leadsError}</p>
        ) : (
          <LeadsPanel
            totalCount={leads.length}
            items={topLeads}
            onViewAll={() => navigate('/conversations/leads')}
          />
        )}
      </section>
      <hr />

      <section aria-labelledby="future-stats-heading">
        <h2 id="future-stats-heading">More stats</h2>
        <p>Add additional dashboard widgets here later (e.g., follow-up rate, avg response time).</p>
      </section>
    </div>
  )
}

export default Dashboard