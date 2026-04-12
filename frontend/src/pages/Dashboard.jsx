import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

import { useConversationsOverview } from '../hooks/useConversationsOverview'
import ActiveConversationsPanel from '../components/ActiveConversationsPanel'
import { useGeneralAnalytics } from '../hooks/useGeneralAnalytics'
import { useLeadsList } from '../hooks/useLeadsList'
import LeadsPanel from '../components/LeadsPanel'
import KpiDelta from '../components/KpiDelta'

import '../styles/Dashboard.css'
import useActiveClinicId from '../hooks/useActiveClinicId'

const MAX_LEADS_PREVIEW = 5
const MAX_ACTIVE_PREVIEW = 6

/**
 * Dashboard page showing:
 * - "Today's summary" KPIs (last 24 hours) with deltas vs previous 24 hours
 * - A preview of active conversations (limited to MAX_ACTIVE_PREVIEW)
 * - A preview of leads (limited to MAX_LEADS_PREVIEW)
 *
 * Data sources:
 * - useGeneralAnalytics({ days: 1, offsetDays: 0 }) for today's window
 * - useGeneralAnalytics({ days: 1, offsetDays: 1 }) for the previous window
 * - useConversationsOverview() for active conversation preview and star toggling
 * - useLeadsList() for leads preview
 *
 * @returns {import('react').JSX.Element}
 */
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
  } = useGeneralAnalytics({ days: 1, offsetDays: 0, enabled: true })

  const {
    stats: prevStats,
    loading: prevLoading,
    error: prevError,
  } = useGeneralAnalytics({ days: 1, offsetDays: 1, enabled: true })

  const {
    leads,
    loading: leadsLoading,
    error: leadsError,
  } = useLeadsList({ logout, enabled: true })

  const topLeads = (leads || []).slice(0, MAX_LEADS_PREVIEW)

  const compareLoading = todaysLoading || prevLoading
  const compareError = todaysError || prevError

  const activeClinicId = useActiveClinicId()
  const isAdminClinicView = Boolean(activeClinicId && window.location.pathname.startsWith('/clinics/'))

  /**
   * Calculates percentage change between two numeric values.
   *
   * Rules:
   * - Returns `null` when values are not finite numbers.
   * - Returns `0` when both current and previous are 0.
   * - Returns `null` when previous is 0 and current is non-zero (avoids infinity).
   *
   * @param {number|string|null|undefined} current - Current period value.
   * @param {number|string|null|undefined} previous - Previous period value.
   * @returns {number|null} Percentage change (e.g. 12.5 for +12.5%), or null when not meaningful.
   */
  function pctChange(current, previous) {
    const c = Number(current)
    const p = Number(previous)
    if (!Number.isFinite(c) || !Number.isFinite(p)) return null
    if (p === 0) return c === 0 ? 0 : null
    return ((c - p) / p) * 100
  }

  if (loading) return <p className="dashboard-muted">Loading...</p>

  if (error) {
    return (
      <div className="dashboard-page">
        <h1>Dashboard</h1>
        <p className="dashboard-error" role="alert">{error}</p>
      </div>
    )
  }

  return (
    <div className="dashboard-page">
      <h1>Dashboard</h1>

      <section aria-labelledby="todays-summary-heading">
        <div className="dashboard-section-header">
          <h2 id="todays-summary-heading" className="dashboard-section-title">
            Today’s summary (last 24 hours)
          </h2>
          <button
            type="button"
            className="dashboard-btn"
            onClick={() =>
              navigate(
                isAdminClinicView
                  ? `/clinics/${activeClinicId}/analytics/general`
                  : '/analytics/general'
              )
            }
          >
            View analytics
          </button>
        </div>

        {compareLoading ? (
          <p className="dashboard-muted">Loading today’s analytics…</p>
        ) : compareError ? (
          <p className="dashboard-error" role="alert">{compareError}</p>
        ) : !todaysStats ? (
          <p className="dashboard-muted">No analytics available.</p>
        ) : (
          <dl className="dashboard-kpis">
            <div className="dashboard-kpi-card">
              <dt className="dashboard-kpi-label">New conversations</dt>
              <dd className="dashboard-kpi-value">
                {todaysStats.total_conversations}
              </dd>
              <div className="dashboard-kpi-delta">
                <KpiDelta
                  value={pctChange(
                    todaysStats.total_conversations,
                    prevStats?.total_conversations,
                  )}
                />
              </div>
            </div>

            <div className="dashboard-kpi-card">
              <dt className="dashboard-kpi-label">Appointments booked</dt>
              <dd className="dashboard-kpi-value">
                {todaysStats.total_appointments}
              </dd>
              <div className="dashboard-kpi-delta">
                <KpiDelta
                  value={pctChange(
                    todaysStats.total_appointments,
                    prevStats?.total_appointments,
                  )}
                />
              </div>
            </div>

            <div className="dashboard-kpi-card">
              <dt className="dashboard-kpi-label">Revenue</dt>
              <dd className="dashboard-kpi-value">
                £{Number(todaysStats.total_revenue || 0).toFixed(2)}
              </dd>
              <div className="dashboard-kpi-delta">
                <KpiDelta
                  value={pctChange(
                    todaysStats.total_revenue,
                    prevStats?.total_revenue,
                  )}
                />
              </div>
            </div>

            <div className="dashboard-kpi-card">
              <dt className="dashboard-kpi-label">Conversion rate</dt>
              <dd className="dashboard-kpi-value">
                {todaysStats.conversion_rate}%
              </dd>
              <div className="dashboard-kpi-delta">
                <KpiDelta
                  value={pctChange(
                    todaysStats.conversion_rate,
                    prevStats?.conversion_rate,
                  )}
                  suffix="pp"
                />
              </div>
              <dd className="dashboard-kpi-subvalue">
                {todaysStats.converted_conversations} of {todaysStats.total_conversations} converted
              </dd>
            </div>
          </dl>
        )}
      </section>

      <hr className="dashboard-divider" />

      <ActiveConversationsPanel
        totalCount={activeConversations.length}
        items={topActive}
        starredSet={starredSet}
        onToggleStar={toggleStar}
        onViewAll={() => navigate('/conversations')}
        onOpenConversation={(id) => navigate(`/conversations/conversations/${id}`)}
      />

      <hr className="dashboard-divider" />

      <section aria-labelledby="leads-summary-heading">
        <h2 id="leads-summary-heading" className="dashboard-section-title"></h2>

        {leadsLoading ? (
          <p className="dashboard-muted">Loading leads…</p>
        ) : leadsError ? (
          <p className="dashboard-error" role="alert">{leadsError}</p>
        ) : (
          <LeadsPanel
            totalCount={leads.length}
            items={topLeads}
            onViewAll={() => navigate('/conversations/leads')}
          />
        )}
      </section>

      <hr className="dashboard-divider" />
    </div>
  )
}

export default Dashboard