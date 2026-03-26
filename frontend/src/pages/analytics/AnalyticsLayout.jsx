import { NavLink, Outlet } from 'react-router'
import '../../styles/ClinicInfo.css'

function AnalyticsLayout() {
  const tabs = [
    { name: 'General', path: 'general' },
    { name: 'Semantic', path: 'semantic' },
  ]

  return (
    <div className="clinic-container">
      <div className="tabs">
        {tabs.map((tab) => (
          <NavLink
            key={tab.name}
            to={tab.path}
            className={({ isActive }) => `tab-button ${isActive ? 'active' : ''}`}
          >
            {tab.name}
          </NavLink>
        ))}
      </div>

      <div className="tab-content">
        <Outlet />
      </div>
    </div>
  )
}

export default AnalyticsLayout