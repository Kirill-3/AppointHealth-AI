import { Navigate } from 'react-router'
import { useAuth } from '../context/AuthContext'
import Register from '../pages/Register'

/**
 * This component is a route used to restrict the register page to only admin users.
 */
function AdminRegisterRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="auth-page">
        <p className="auth-subtitle">Loading…</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.roleName !== 'admin') {
    return <Navigate to="/" replace />
  }

  return <Register />
}

export default AdminRegisterRoute
