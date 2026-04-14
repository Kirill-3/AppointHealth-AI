import { NavLink, Outlet } from 'react-router'
import "../../styles/ClinicInfo.css"

function AllClinicsLayout() {
  const tabs = [
    { name: "All Clinics", path: "" }, 
    { name: "All Clinic Details", path: "all-clinic-details" },
  ]

  return (
    <div className="clinic-container">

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

      <div className="tab-content">
        <Outlet />
      </div>

    </div>
  )
}

export default AllClinicsLayout