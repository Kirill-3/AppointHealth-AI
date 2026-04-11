import { NavLink, Outlet } from 'react-router'
import "../../styles/ClinicInfo.css"

function AllClinicsLayout() {
  const tabs = [
    { name: "All Clinics", path: "" }, // default tab
    { name: "New Clinics", path: "new-clinics" },
  ]

  return (
    <div className="clinic-container">

      {/* Top Tabs */}
      <div className="tabs">
        {tabs.map((tab) => (
          <NavLink
            key={tab.name}
            to={tab.path}
            end={tab.path === ""}
            className={({ isActive }) =>
              `tab-button ${isActive ? "active" : ""}`
            }
          >
            {tab.name}
          </NavLink>
        ))}
      </div>

      {/* Active tab content */}
      <div className="tab-content">
        <Outlet />
      </div>

    </div>
  )
}

export default AllClinicsLayout