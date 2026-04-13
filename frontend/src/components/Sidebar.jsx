import { NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext'
import dashboardIcon from '../assets/dashboard-icon.svg'
import clinicIcon from '../assets/clinic-icon.png'
import conversationIcon from '../assets/conversation-icon.jpg'
import analyticsIcon from '../assets/analytics-icon.webp'
import settingsIcon from '../assets/settings-icon.png'

const adminPages = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: dashboardIcon },
  { name: 'Analytics', path: '/analytics', icon: analyticsIcon },
  { name: 'Settings', path: '/settings', icon: settingsIcon },
]

const clinicPages = [
  { name: 'Dashboard', path: '/', icon: dashboardIcon },
  { name: 'Clinic Info', path: '/clinic-info', icon: clinicIcon },
  { name: 'Conversations', path: '/conversations', icon: conversationIcon },
  { name: 'Analytics', path: '/analytics', icon: analyticsIcon },
  { name: 'Settings', path: '/settings', icon: settingsIcon },
]

function Sidebar() {
  const { user } = useAuth()

  const pages = user.roleName === 'admin' ? adminPages : clinicPages
  // Rendered only when authenticated (see App.jsx); user is always set here
  return ( 
    <nav className="sidebar">
      <div className="sidebar-button sidebar-user-link">
        {user.name}
      </div>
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
          <img className="sidebar-icon" src={page.icon} alt="" />
          {page.name}
        </NavLink>
      ))}
    </nav> 
  )
}

export default Sidebar