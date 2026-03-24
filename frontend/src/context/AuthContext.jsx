import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    /*
    fetch('http://localhost:8000/api/session/', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.authenticated) {
          setUser({
            staffId: data.staff_id,
            name: data.staff_name,
            email: data.staff_email,
            roleName: data.role_name || '',
            clinicId: data.clinic_id,
          })
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false)) */
      setLoading(false)
  }, [])

  const login = (userData) => {
    setUser({
      staffId: userData.staff_id,
      name: userData.staff_name,
      email: userData.staff_email,
      roleName: userData.role_name || '',
      clinicId: userData.clinic_id,
    })
  }

  const logout = useCallback(async () => {
    await fetch('http://localhost:8000/api/logout/', {
      method: 'POST',
      credentials: 'include',
    })
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
