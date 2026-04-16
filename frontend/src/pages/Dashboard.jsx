import { useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import { API_BASE } from '../utils/sentimentUtils'
import { fetchClinicDetails } from '../api/clinicsApi'

import { useConversationsOverview } from '../hooks/useConversationsOverview'
import ActiveConversationsPanel from '../components/ActiveConversationsPanel'
import { useGeneralAnalytics } from '../hooks/useGeneralAnalytics'
import { useLeadsList } from '../hooks/useLeadsList'
import LeadsPanel from '../components/LeadsPanel'
import KpiDelta from '../components/KpiDelta'
import { useGeneralLeaderboard } from '../hooks/useGeneralLeaderboard'
import AdminLeaderboardTable from '../components/AdminLeaderboardTable'

import '../styles/Dashboard.css'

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
  const [searchParams, setSearchParams] = useSearchParams()
  const { user, logout } = useAuth()
  const isAdmin = (user?.roleName || '').toLowerCase() === 'admin'
  const [windowDays, setWindowDays] = useState(1)

  const [clinics, setClinics] = useState([])
  const [clinicId, setClinicId] = useState(searchParams.get('clinic_id') || '')
  const [clinicsError, setClinicsError] = useState(null)

  const isClinicView = Boolean(clinicId)
  const showAdminDashboard = isAdmin && !isClinicView

  const [selectedClinic, setSelectedClinic] = useState(null)
  const [selectedClinicLoading, setSelectedClinicLoading] = useState(false)
  const [selectedClinicError, setSelectedClinicError] = useState('')

useEffect(() => {
    const clinicIdFromUrl = searchParams.get('clinic_id') || ''
    setClinicId(clinicIdFromUrl)
  }, [searchParams])

useEffect(() => {
  if (!isAdmin) return

  let ignore = false

  async function loadClinics() {
    setClinicsError(null)
    try {
      const res = await fetch(`${API_BASE}/api/analytics/clinics/`, { credentials: 'include' })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body?.error || 'Failed to load clinics')

      if (!ignore) {
        const list = Array.isArray(body?.clinics) ? body.clinics : []
        setClinics(list)
      }
    } catch (e) {
      if (!ignore) setClinicsError(e?.message || 'Failed to load clinics')
    }
  }

  loadClinics()
  return () => {
    ignore = true
  }
}, [isAdmin])

useEffect(() => {
    let ignore = false

    async function loadSelectedClinic() {
      if (!clinicId) {
        setSelectedClinic(null)
        setSelectedClinicError('')
        setSelectedClinicLoading(false)
        return
      }

      try {
        setSelectedClinicLoading(true)
        setSelectedClinicError('')

        const data = await fetchClinicDetails(clinicId)

        if (!ignore) {
          setSelectedClinic(data)
        }
      } catch (e) {
        if (!ignore) {
          setSelectedClinic(null)
          setSelectedClinicError(e?.message || 'Failed to load clinic details')
        }
      } finally {
        if (!ignore) {
          setSelectedClinicLoading(false)
        }
      }
    }

    loadSelectedClinic()

    return () => {
      ignore = true
    }
  }, [clinicId])


  const {
    loading,
    error,
    starredSet,
    toggleStar,
    activeConversations,
    topActive,
} = useConversationsOverview({ logout, topN: MAX_ACTIVE_PREVIEW, clinicId, enabled: !showAdminDashboard })
  const {
    stats: todaysStats,
    loading: todaysLoading,
    error: todaysError,
} = useGeneralAnalytics({ days: windowDays, offsetDays: 0, clinicId, enabled: true })

  const {
    stats: prevStats,
    loading: prevLoading,
    error: prevError,
} = useGeneralAnalytics({ days: windowDays, offsetDays: windowDays, clinicId, enabled: true })
  const {
    leads,
    loading: leadsLoading,
    error: leadsError,
} = useLeadsList({ logout, clinicId, enabled: !showAdminDashboard })

    const { rows: leaderboardRows, loading: leaderboardLoading, error: leaderboardError } =
    useGeneralLeaderboard({ days: windowDays, offsetDays: 0, enabled: showAdminDashboard })

  const topLeads = (leads || []).slice(0, MAX_LEADS_PREVIEW)

  const compareLoading = todaysLoading || prevLoading
  const compareError = todaysError || prevError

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

  function handleClinicChange(nextClinicId) {
    setClinicId(nextClinicId)

    const nextParams = new URLSearchParams(searchParams)

    if (nextClinicId) {
      nextParams.set('clinic_id', nextClinicId)
    } else {
      nextParams.delete('clinic_id')
    }

    setSearchParams(nextParams)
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

      {isAdmin && isClinicView && (
        <div style={{ marginBottom: '1rem' }}>
          {selectedClinicLoading ? (
            <p className="dashboard-muted">Loading selected clinic...</p>
          ) : selectedClinicError ? (
            <p className="dashboard-error" role="alert">{selectedClinicError}</p>
          ) : (
            <p className="dashboard-muted">
              Viewing:{' '}
              <strong>
                {selectedClinic?.clinic?.clinic_name ||
                  selectedClinic?.clinic_name ||
                  'Selected clinic'}
              </strong>
            </p>
          )}
        </div>
      )}

      <section aria-labelledby="todays-summary-heading">
        <div className="dashboard-section-header">
          <h2 id="todays-summary-heading" className="dashboard-section-title">
            Summary
          </h2>
  <div className="semantic-controls" style={{ padding: 0, background: 'transparent', border: 0 }}>
  <label>
    <span>Window: </span>
    <select value={windowDays} onChange={(e) => setWindowDays(Number(e.target.value))}>
      <option value={1}>24 hours</option>
      <option value={7}>7 days</option>
      <option value={30}>30 days</option>
    </select>
  </label>

  {showAdminDashboard && clinics.length > 0 && (
    <label>
      <span>Clinic</span>
      <select value={clinicId} onChange={(e) => handleClinicChange(e.target.value)}>

        <option value="">All clinics</option>
        {clinics.map((c) => (
          <option key={c.clinic_id} value={c.clinic_id}>
            {c.clinic_name}
          </option>
        ))}
      </select>
    </label>
  )}
</div>
          <button
            type="button"
            className="dashboard-btn"
            onClick={() => navigate(`/analytics/general${clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''}`)}
          >
            View analytics
          </button>
        </div>

         {clinicsError && (
          <p className="dashboard-error" role="alert">
            {clinicsError}
          </p>
        )}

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

      <hr className="dashboard-divider" />

        {showAdminDashboard && (
  <>
    {leaderboardLoading ? (
      <p className="dashboard-muted">Loading leaderboard…</p>
    ) : leaderboardError ? (
      <p className="dashboard-error" role="alert">{leaderboardError}</p>
    ) : (
      <AdminLeaderboardTable
        rows={leaderboardRows}
        onSelectClinic={(id) => navigate(`/analytics/general?clinic_id=${encodeURIComponent(id)}`)}
      />
    )}
  </>
)}


      </section>

      <hr className="dashboard-divider" />

      {!showAdminDashboard && (
    <ActiveConversationsPanel
    totalCount={activeConversations.length}
    items={topActive}
    starredSet={starredSet}
    onToggleStar={toggleStar}
    onViewAll={() => navigate(`/conversations${clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''}`)}
    onOpenConversation={(id) => navigate(`/conversations/${id}${clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''}`)}
    />
    )}

      {!showAdminDashboard && (
  <>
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
          onViewAll={() => navigate(`/conversations/leads${clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''}`)}
        />
      )}
    </section>

    <hr className="dashboard-divider" />
  </>
)}
    </div>
  )
}

export default Dashboard