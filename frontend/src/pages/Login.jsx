import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState({ text: '', type: '' })

  /* Errors handling for the login form */
  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage({ text: '', type: '' })

    if (!email.trim()) {
      setMessage({ text: 'Email is required.', type: 'error' })
      return
    }

    if (!password) {
      setMessage({ text: 'Password is required.', type: 'error' })
      return
    }

    // Try to connect to the server and login the user
    try {
      const res = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (res.ok) {
        login({
          staff_id: data.staff_id,
          staff_name: data.staff_name,
          staff_email: email,
          role_name: data.role_name,
          clinic_id: data.clinic_id,
        })
        setMessage({ text: data.message, type: 'success' })
        setEmail('')
        setPassword('')
        navigate('/')
      } else {
        // If the login is unsuccessful, set the message and clear the form
        setMessage({ text: data.error, type: 'error' })
      }
    } catch {
      // If the login is unsuccessful, set the message and clear the form
      setMessage({ text: 'Unable to connect to server.', type: 'error' })
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to your account</p>

        {message.text && (
          <div className={`auth-message ${message.type}`}>
            {message.text}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="auth-button">
            Sign in
          </button>
        </form>

        <p className="auth-footer">Want to join us? Contact us.</p>
      </div>
    </div>
  )
}

export default Login
