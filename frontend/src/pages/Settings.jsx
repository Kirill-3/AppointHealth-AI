import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

function Settings() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  if (!user) {
    return (
      <div>
        <h1>Account</h1>
        <p>You are not logged in.</p>
      </div>
    )
  }

  return (
    <div>
      <h1>Account Details</h1>
      <p><strong>Name:</strong> {user.name}</p>
      <p><strong>Email:</strong> {user.email}</p>
      <button className="auth-button" onClick={handleLogout} style={{ maxWidth: '200px', marginTop: '1.5rem' }}>
        Log out
      </button>
    </div>
  )
}
export default Settings