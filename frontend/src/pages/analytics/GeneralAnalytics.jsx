import { useState, useEffect } from 'react'
import { useSearchParams, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, AreaChart, Area, } from 'recharts'
import patientsIcon from '../../assets/patients-icon.png'
import calendarIcon from '../../assets/Calendar-icon.png'
import revenueIcon from '../../assets/revenue-icon.png'
import conversionIcon from '../../assets/conversion-icon.png'
import clinicIcon from '../../assets/clinic-icon-blue.png'
import conversationIcon from '../../assets/conversations-icon-blue.png'
import '../../styles/Analytics.css'

const TIME_FILTERS = [
  { label: '7 Days', value: '7' },
  { label: '30 Days', value: '30' },
  { label: '1 Year', value: '365' },
  { label: 'All Time', value: 'all' },
]

function GeneralAnalytics() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const isAdmin = user?.roleName === 'admin'
  const [stats, setStats] = useState(null)
  const [adminStats, setAdminStats] = useState(null)
  const [initialLoad, setInitialLoad] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [timeRange, setTimeRange] = useState('all')

  // Admin-specific state
  const [adminTimeRange, setAdminTimeRange] = useState('all')
  const [adminRefreshing, setAdminRefreshing] = useState(false)
  const [clinicsList, setClinicsList] = useState([])
  const [selectedClinicId, setSelectedClinicId] = useState(searchParams.get('clinic_id') || '')
  const [clinicStats, setClinicStats] = useState(null)
  const [clinicTimeRange, setClinicTimeRange] = useState('all')

  // Keep URL in sync when clinic selection changes
  const handleClinicChange = (id) => {
    setSelectedClinicId(id)
    setClinicTimeRange('all')
    if (id) {
      setSearchParams({ clinic_id: id })
    } else {
      setSearchParams({})
    }
  }

  // Fetch admin KPIs (reacts to time range changes)
  useEffect(() => {
    if (!isAdmin) return

    setAdminRefreshing(true)
    fetch(`http://localhost:8000/api/analytics/general/admin/stats/?days=${adminTimeRange}`, {
      credentials: 'include',
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load admin analytics')
        return res.json()
      })
      .then((data) => {
        setAdminStats(data)
        setAdminRefreshing(false)
      })
      .catch((err) => {
        console.error(err)
        setAdminRefreshing(false)
      })
  }, [isAdmin, adminTimeRange])

  // Admin: fetch list of clinics for the dropdown
  useEffect(() => {
    if (!isAdmin) return

    fetch('http://localhost:8000/api/analytics/general/admin/clinics/', {
      credentials: 'include',
    })
      .then((res) => res.json())
      .then((data) => setClinicsList(data.clinics || []))
      .catch((err) => console.error(err))
  }, [isAdmin])

  // Admin: fetch selected clinic's analytics
  useEffect(() => {
    if (!isAdmin || !selectedClinicId) {
      setClinicStats(null)
      return
    }

    setRefreshing(true)
    fetch(`http://localhost:8000/api/analytics/general/stats/?clinic_id=${selectedClinicId}&days=${clinicTimeRange}`, {
      credentials: 'include',
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load clinic analytics')
        return res.json()
      })
      .then((data) => {
        setClinicStats(data)
        setRefreshing(false)
      })
      .catch((err) => {
        console.error(err)
        setRefreshing(false)
      })
  }, [isAdmin, selectedClinicId, clinicTimeRange])

  // Fetch clinic only KPIs (skip for admin)
  useEffect(() => {
    if (!user?.clinicId || isAdmin) {
      setInitialLoad(false)
      return
    }

    setRefreshing(true)
    fetch(`http://localhost:8000/api/analytics/general/stats/?days=${timeRange}`, {
      credentials: 'include',
    })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load analytics')
        return res.json()
      })
      .then((data) => {
        setStats(data)
        setInitialLoad(false)
        setRefreshing(false)
      })
      .catch((err) => {
        console.error(err)
        setError(err.message)
        setInitialLoad(false)
        setRefreshing(false)
      })
  }, [user, isAdmin, timeRange])

  if (initialLoad && !isAdmin) return <p>Loading analytics...</p>

  if (error && !stats && !adminStats) return <p className="analytics-error">{error}</p>

  if (!stats && !adminStats) return <p className="analytics-description">No analytics data available.</p>

  return (
    <div>
      <h1 className="analytics-title">
        {isAdmin && selectedClinicId
          ? `${clinicsList.find((c) => c.clinic_id === selectedClinicId)?.clinic_name || 'Clinic'} Analytics`
          : 'Analytics'}
      </h1>
      {error && <p className="analytics-error">{error}</p>}
      <p className="analytics-description">
        {isAdmin && selectedClinicId
          ? 'Viewing analytics for the selected clinic.'
          : isAdmin
            ? 'Track your Businesses performance and insights.'
            : "Track your clinic's performance and insights."}
      </p>

      {isAdmin && selectedClinicId && (
        <button
          className="analytics-time-btn"
          style={{ marginBottom: 16 }}
          onClick={() => navigate('/')}
        >
          ← Back to dashboard
        </button>
      )}

      {/* Admin only KPIs — hidden when viewing a specific clinic */}
      {isAdmin && adminStats && !selectedClinicId && (
        <>
        <div className="analytics-time-filters">
          {TIME_FILTERS.map((f) => (
            <button
              key={f.value}
              className={`analytics-time-btn ${adminTimeRange === f.value ? 'active' : ''}`}
              onClick={() => setAdminTimeRange(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div style={{ opacity: adminRefreshing ? 0.5 : 1, transition: 'opacity 0.2s ease', pointerEvents: adminRefreshing ? 'none' : 'auto' }}>
        <div className="general-kpis" style={{ marginTop: 16 }}>
          <div className="general-kpi-card">
            <img className="general-kpi-icon-img" src={clinicIcon} alt="Clinics Registered" />
            <div className="general-kpi-value">{adminStats.total_clinics}</div>
            <div className="general-kpi-label">Clinics Registered</div>
            <div className="general-kpi-desc">Total number of clinics on the platform</div>
          </div>
          <div className="general-kpi-card">
            <img className="general-kpi-icon-img" src={calendarIcon} alt="Total Appointments" />
            <div className="general-kpi-value">{adminStats.total_appointments}</div>
            <div className="general-kpi-label">Appointments Booked</div>
            <div className="general-kpi-desc">Total appointments across all clinics</div>
          </div>
          <div className="general-kpi-card">
            <img className="general-kpi-icon-img" src={revenueIcon} alt="Total Revenue" />
            <div className="general-kpi-value">£{Number(adminStats.total_revenue).toFixed(2)}</div>
            <div className="general-kpi-label">Revenue</div>
            <div className="general-kpi-desc">Total revenue from booked appointments across all clinics</div>
          </div>
          <div className="general-kpi-card">
            <img className="general-kpi-icon-img" src={conversationIcon} alt="Total Conversations" />
            <div className="general-kpi-value">{adminStats.total_conversations}</div>
            <div className="general-kpi-label">Conversations</div>
            <div className="general-kpi-desc">Total conversations across all clinics</div>
          </div>
        </div>

        <div className="analytics-card" style={{ marginTop: 24 }}>
          <h2 className="analytics-card-title">Appointments by Day of Week</h2>
          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={adminStats.appointments_by_day}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" name="Appointments" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="analytics-card" style={{ marginTop: 24 }}>
          <h2 className="analytics-card-title">Message Activity by Time of Day</h2>
          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={adminStats.messages_by_hour}>
                <defs>
                  <linearGradient id="adminMsgGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" interval={1} fontSize={11} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Messages"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fill="url(#adminMsgGradient)"
                  dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#2563eb' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        </div>

        </>
      )}

      {/* Selected clinic analytics — shown when a clinic is picked */}
      {isAdmin && selectedClinicId && (
        <>
        {clinicStats && (
          <>
          <div className="analytics-time-filters">
            {TIME_FILTERS.map((f) => (
              <button
                key={f.value}
                className={`analytics-time-btn ${clinicTimeRange === f.value ? 'active' : ''}`}
                onClick={() => setClinicTimeRange(f.value)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div style={{ opacity: refreshing ? 0.5 : 1, transition: 'opacity 0.2s ease', pointerEvents: refreshing ? 'none' : 'auto' }}>
          <div className="general-kpis" style={{ marginTop: 16 }}>
            <div className="general-kpi-card">
              <img className="general-kpi-icon-img" src={patientsIcon} alt="Total Patients" />
              <div className="general-kpi-value">{clinicStats.total_patients}</div>
              <div className="general-kpi-label">Total Patients</div>
              <div className="general-kpi-desc">Unique patients linked to this clinic</div>
            </div>
            <div className="general-kpi-card">
              <img className="general-kpi-icon-img" src={calendarIcon} alt="Appointments Booked" />
              <div className="general-kpi-value">{clinicStats.total_appointments}</div>
              <div className="general-kpi-label">Appointments Booked</div>
              <div className="general-kpi-desc">Total appointments at this clinic</div>
            </div>
            <div className="general-kpi-card">
              <img className="general-kpi-icon-img" src={revenueIcon} alt="Revenue" />
              <div className="general-kpi-value">£{clinicStats.total_revenue.toFixed(2)}</div>
              <div className="general-kpi-label">Revenue</div>
              <div className="general-kpi-desc">Revenue from booked appointments</div>
            </div>
            <div className="general-kpi-card">
              <img className="general-kpi-icon-img" src={conversionIcon} alt="Conversion Rate" />
              <div className="general-kpi-value">{clinicStats.conversion_rate}%</div>
              <div className="general-kpi-label">Conversion Rate</div>
              <div className="general-kpi-desc">
                {clinicStats.converted_conversations} of {clinicStats.total_conversations} conversations led to a booking
              </div>
            </div>
          </div>

          <div className="analytics-card" style={{ marginTop: 24 }}>
            <h2 className="analytics-card-title">Appointments by Day of Week</h2>
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={clinicStats.appointments_by_day}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Appointments" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="analytics-card" style={{ marginTop: 24 }}>
            <h2 className="analytics-card-title">Message Activity by Time of Day</h2>
            <div className="analytics-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={clinicStats.messages_by_hour}>
                  <defs>
                    <linearGradient id="clinicMsgGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" interval={1} fontSize={11} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="count"
                    name="Messages"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#clinicMsgGradient)"
                    dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, fill: '#2563eb' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
          </div>
          </>
        )}
        </>
      )}

      {/* Clinic only KPIs */}
      {stats && (
      <>
      <div className="analytics-time-filters">
        {TIME_FILTERS.map((f) => (
          <button
            key={f.value}
            className={`analytics-time-btn ${timeRange === f.value ? 'active' : ''}`}
            onClick={() => setTimeRange(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div
        className="analytics-content"
        style={{ opacity: refreshing ? 0.5 : 1, transition: 'opacity 0.2s ease', pointerEvents: refreshing ? 'none' : 'auto' }}
      >
      <div className="general-kpis">
        {/* Total Patients */}
        <div className="general-kpi-card">
          <img className="general-kpi-icon-img" src={patientsIcon} alt="Total Patients" />
          <div className="general-kpi-value">{stats.total_patients}</div>
          <div className="general-kpi-label">Total Patients</div>
          <div className="general-kpi-desc">Unique patients linked to your clinic</div>
        </div>
        {/* Appointments Booked */}
        <div className="general-kpi-card">
          <img className="general-kpi-icon-img" src={calendarIcon} alt="Appointments Booked" />
          <div className="general-kpi-value">{stats.total_appointments}</div>
          <div className="general-kpi-label">Appointments Booked</div>
          <div className="general-kpi-desc">Total appointments booked at your clinic</div>
        </div>
        {/* Revenue */}
        <div className="general-kpi-card">
          <img className="general-kpi-icon-img" src={revenueIcon} alt="Revenue" />
          <div className="general-kpi-value">£{stats.total_revenue.toFixed(2)}</div>
          <div className="general-kpi-label">Revenue</div>
          <div className="general-kpi-desc">Total revenue from booked appointments</div>
        </div>
        {/* Conversion Rate */}
        <div className="general-kpi-card">
          <img className="general-kpi-icon-img" src={conversionIcon} alt="Conversion Rate" />
          <div className="general-kpi-value">{stats.conversion_rate}%</div>
          <div className="general-kpi-label">Conversion Rate</div>
          <div className="general-kpi-desc">
            {stats.converted_conversations} of {stats.total_conversations} conversations led to a booking
          </div>
        </div>
      </div>

      {/* Appointments by Day of Week */}
      <div className="analytics-card" style={{ marginTop: 24 }}>
        <h2 className="analytics-card-title">Appointments by Day of Week</h2>
        <div className="analytics-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.appointments_by_day}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" name="Appointments" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Message Activity by Time of Day */}
      <div className="analytics-card" style={{ marginTop: 24 }}>
        <h2 className="analytics-card-title">Message Activity by Time of Day</h2>
        <div className="analytics-chart">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.messages_by_hour}>
              <defs>
                <linearGradient id="msgGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" interval={1} fontSize={11} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="count"
                name="Messages"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="url(#msgGradient)"
                dot={{ r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6, fill: '#2563eb' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      </div>
      </>
      )}
    </div>
  )
}

export default GeneralAnalytics