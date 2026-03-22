import { NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext'

const pages = [
  { name: 'Dashboard', path: '/' },
  { name: 'Clinic Details', path: '/clinic-details' },
  { name: 'Conversations', path: '/conversations' },
  { name: 'Analytics', path: '/analytics' },
  { name: 'Settings', path: '/settings' },
]

function Sidebar() {
  const { user } = useAuth()
  // separate the sidebar for admin and non-admin users
  return (
    <nav className="sidebar">
      {user ? (
        <>
          <NavLink
            to="/account"
            className={({ isActive }) => `sidebar-button sidebar-user-link ${isActive ? 'active' : ''}`}
          >
            {user.name}
          </NavLink>
          {user.roleName === 'admin' && (
            <NavLink
              to="/register"
              className={({ isActive }) => `sidebar-button ${isActive ? 'active' : ''}`}
            >
              Register
            </NavLink>
          )}
        </>
      ) : (
        <NavLink
          to="/login"
          className={({ isActive }) => `sidebar-button ${isActive ? 'active' : ''}`}
        >
          Login
        </NavLink>
      )}
      {pages.map((page) => (
        <NavLink
          key={page.name}
          to={page.path}
          className={({ isActive }) => `sidebar-button ${isActive ? 'active' : ''}`}
        >
          {page.name}
        </NavLink>
      ))}
    </nav>
  )
}

export default Sidebar