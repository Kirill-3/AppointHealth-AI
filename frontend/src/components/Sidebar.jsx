// Reference: https://www.geeksforgeeks.org/reactjs/how-to-create-a-responsive-sidebar-with-dropdown-menu-in-reactjs/

import { NavLink } from 'react-router'

const pages = [
  { name: 'Register', path: '/register' },
  { name: 'Dashboard', path: '/' },
  { name: 'Clinic Details', path: '/clinic-details' },
  { name: 'Conversations', path: '/conversations' },
  { name: 'Analytics', path: '/analytics' },
  { name: 'Settings', path: '/settings' },
]

function Sidebar() {
  return (
    <nav className="sidebar">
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