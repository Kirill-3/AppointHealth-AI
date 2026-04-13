import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchClinics } from '../api/clinicsApi'
import '../styles/AdminDashboard.css'

function AdminDashboard() {
  const navigate = useNavigate()
  const [clinics, setClinics] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let ignore = false

    async function loadClinics() {
      try {
        setLoading(true)
        setError('')
        const data = await fetchClinics()
        if (!ignore) {
          setClinics(Array.isArray(data) ? data : [])
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load clinics.')
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    loadClinics()

    return () => {
      ignore = true
    }
  }, [])

  const clinicCount = useMemo(() => clinics.length, [clinics])

  return (
    <div className="admin-dashboard-page">
      <div className="admin-dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Select a clinic to open its dashboard, clinic info, conversations and analytics.</p>
        </div>
        <div className="admin-dashboard-summary-card">
          <span className="admin-summary-label">Total clinics</span>
          <strong className="admin-summary-value">{clinicCount}</strong>
        </div>
      </div>

      {loading ? (
        <p className="admin-dashboard-muted">Loading clinics…</p>
      ) : error ? (
        <p className="admin-dashboard-error" role="alert">{error}</p>
      ) : clinics.length === 0 ? (
        <p className="admin-dashboard-muted">No clinics found.</p>
      ) : (
        <section className="admin-clinic-grid" aria-label="Clinics">
          {clinics.map((clinic) => (
            <div
              key={clinic.clinic_id}
              className="admin-clinic-card"
              role="button"
              tabIndex={0}
              onClick={() => navigate(`/clinics/${clinic.clinic_id}/dashboard`)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  navigate(`/clinics/${clinic.clinic_id}/dashboard`)
                }
              }}
            >
              <div className="admin-clinic-card-top">
                <div>
                  <h2>{clinic.clinic_name}</h2>
                  <p className="admin-clinic-location">
                    {[clinic.city, clinic.country].filter(Boolean).join(', ') || 'Location unavailable'}
                  </p>
                </div>
                <span className="admin-clinic-status">Active</span>
              </div>

              <div className="admin-clinic-details">
                <div>
                  <span className="admin-detail-label">Email</span>
                  <strong>{clinic.email || 'Not set'}</strong>
                </div>
                <div>
                  <span className="admin-detail-label">Phone</span>
                  <strong>{clinic.phone || 'Not set'}</strong>
                </div>
              </div>

              <div className="admin-clinic-card-actions">
                <button
                  type="button"
                  className="admin-card-link"
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate(`/clinics/${clinic.clinic_id}/info/details`)
                  }}
                >
                  Clinic info
                </button>

                <button
                  type="button"
                  className="admin-card-link"
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate(`/clinics/${clinic.clinic_id}/analytics/general`)
                  }}
                >
                  Analytics
                </button>

                <button
                  type="button"
                  className="admin-card-primary"
                  onClick={(e) => {
                    e.stopPropagation()
                    navigate(`/clinics/${clinic.clinic_id}/dashboard`)
                  }}
                >
                  View clinic
                </button>
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

export default AdminDashboard