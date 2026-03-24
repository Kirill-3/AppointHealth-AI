import { NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext'

const pages = [
  { name: 'Dashboard', path: '/' },
  { name: 'Clinic Info', path: '/clinic-info' },
  { name: 'Conversations', path: '/conversations' },
  { name: 'Analytics', path: '/analytics' },
  { name: 'Settings', path: '/settings' },
]

function Sidebar() {
  const { user } = useAuth()
  // Rendered only when authenticated (see App.jsx); user is always set here
  return ( 
    <nav className="sidebar">
      <NavLink
        to="/account"
        className={({ isActive }) => `sidebar-button sidebar-user-link ${isActive ? 'active' : ''}`}
      >
        {user.name} 
      {/* Admin only route */}
      </NavLink>
      {user.roleName === 'admin' && (
        <NavLink
          to="/register"
          className={({ isActive }) => `sidebar-button ${isActive ? 'active' : ''}`}
        >
          Register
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