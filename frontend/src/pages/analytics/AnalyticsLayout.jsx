import { NavLink, Outlet, useSearchParams } from 'react-router'
import '../../styles/ClinicInfo.css'

/**
 * Analytics layout page.
 *
 * Provides the analytics tab navigation (General vs Semantic) and renders the
 * active analytics route via <Outlet />.
 *
 * Styling is shared with the Clinic Info page (tabs and container) via
 * `ClinicInfo.css` to keep a consistent black/grey/white theme.
 *
 * @returns {import('react').JSX.Element}
 */
function AnalyticsLayout() {
  /**
   * Analytics tab definitions used for rendering the tab bar.
   * Paths are relative to the parent analytics route.
   *
   * @type {{name: string, path: string}[]}
   */
  const [searchParams] = useSearchParams()
  const clinicId = searchParams.get('clinic_id') || ''
  const suffix = clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''

  const tabs = [
    { name: 'General', path: `/analytics/general${suffix}` },
    { name: 'Semantic', path: `/analytics/semantic${suffix}` },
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