import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

function Settings() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [details, setDetails] = useState(null)

  useEffect(() => {
    if (!user) {
      return
    }

    fetch('http://localhost:8000/api/account/', { credentials: 'include' })
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load account details')
        return res.json()
      })
      .then((data) => {
        setDetails(data)
      })
      .catch((err) => {
        console.error(err)
      })
  }, [user])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (!user) {
    return (
      <div style={styles.container}>
        <h1 style={styles.title}>Account</h1>
        <p>You are not logged in.</p>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>Account Details</h1>
      <p style={styles.subtitle}>Your personal account information.</p>

      <div style={styles.card}>
        <div style={styles.row}>
          <span style={styles.label}>Name</span>
          <span style={styles.value}>{details?.staff_name || user.name}</span>
        </div>
        <div style={styles.divider} />

        <div style={styles.row}>
          <span style={styles.label}>Email</span>
          <span style={styles.value}>{details?.staff_email || user.email}</span>
        </div>
        <div style={styles.divider} />

        <div style={styles.row}>
          <span style={styles.label}>Clinic</span>
          <span style={styles.value}>{details?.clinic_name || 'N/A'}</span>
        </div>
        <div style={styles.divider} />

        <div style={styles.row}>
          <span style={styles.label}>Role</span>
          <span style={{
            ...styles.value,
            textTransform: 'capitalize',
          }}>
            {details?.role_name || user.roleName || 'N/A'}
          </span>
        </div>
        <div style={styles.divider} />

        <div style={styles.row}>
          <span style={styles.label}>Calendar</span>
          <span style={styles.value}>
            {details?.google_calendar_link ? (
              <a
                href={details.google_calendar_link}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.link}
              >
                {details.google_calendar_link}
              </a>
            ) : 'N/A'}
          </span>
        </div>
      </div>

      <button
        className="auth-button"
        onClick={handleLogout}
        style={styles.logoutBtn}
      >
        Log out
      </button>
    </div>
  )
}

const styles = {
  container: {
    width: '100%',
    maxWidth: '100%',
    padding: '0 24px',
    boxSizing: 'border-box',
  },
  title: {
    fontSize: 26,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    color: '#6b7280',
    fontSize: 15,
    marginBottom: 28,
  },
  card: {
    background: '#fff',
    borderRadius: 12,
    border: '1px solid #e5e7eb',
    padding: '8px 24px',
    width: '100%',
    boxSizing: 'border-box',
  },
  row: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '16px 0',
    gap: 24,
  },
  label: {
    fontWeight: 600,
    color: '#374151',
    fontSize: 15,
    minWidth: 100,
    flexShrink: 0,
  },
  value: {
    color: '#6b7280',
    fontSize: 15,
    textAlign: 'right',
    flex: 1,
  },
  divider: {
    height: 1,
    background: '#f3f4f6',
  },
  link: {
    color: '#2563eb',
    textDecoration: 'none',
    wordBreak: 'break-all',
  },
  logoutBtn: {
    maxWidth: 200,
    marginTop: 24,
  },
}

export default Settings