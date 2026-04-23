import { NavLink } from 'react-router'
import { useAuth } from '../context/AuthContext'
import dashboardIcon from '../assets/dashboard-icon.svg'
import clinicIcon from '../assets/clinic-icon.png'
import conversationIcon from '../assets/conversation-icon.jpg'
import analyticsIcon from '../assets/analytics-icon.webp'
import settingsIcon from '../assets/settings-icon.png'
import registerIcon from '../assets/register-icon.png'

function Sidebar() {
  const { user } = useAuth()

  const isAdmin = user.roleName === 'admin'

  const clinicPage = isAdmin
    ? { name: 'All Clinics', path: '/all-clinics', icon: clinicIcon }
    : { name: 'Clinic Info', path: '/clinic-info', icon: clinicIcon }

  const pages = [
    { name: 'Dashboard', path: '/', icon: dashboardIcon },
    clinicPage,
    ...(!isAdmin
    ? [{ name: 'Conversations', path: '/conversations', icon: conversationIcon }]
    : []),
    { name: 'Analytics', path: '/analytics', icon: analyticsIcon },
    { name: 'Settings', path: '/settings', icon: settingsIcon },
  ]

  return (
    <nav className="sidebar">
      <div className="sidebar-button sidebar-user-link">
        {user.name}
      </div>

      {isAdmin && (
        <NavLink
          to="/register"
          className={({ isActive }) =>
            `sidebar-button ${isActive ? 'active' : ''}`
          }
        >
          <img className="sidebar-icon" src={registerIcon} alt="" />
          Register
        </NavLink>
      )}

      {pages.map((page) => (
        <NavLink
          key={page.name}
          to={page.path}
          className={({ isActive }) =>
            `sidebar-button ${isActive ? 'active' : ''}`
          }
        >
          <img className="sidebar-icon" src={page.icon} alt="" />
          {page.name}
        </NavLink>
      ))}
    </nav>
  )
}

export default Sidebar