import { NavLink, Outlet } from "react-router-dom";
import "../../styles/ClinicInfo.css";

function ClinicInfoLayout() {
  const tabs = [
    { name: "Details", path: "details" },
    { name: "AI Setup", path: "ai-setup" },
    { name: "Staff", path: "staff" },
    { name: "Communications", path: "communications" },
    {name: "Automation Emails", path: "automation-emails"}
  ];

  return (
    <div className="clinic-container">


      {/* Top Tabs */}
      <div className="tabs">
        {tabs.map((tab) => (
          <NavLink
            key={tab.name}
            to={tab.path}
            className={({ isActive }) => `tab-button ${isActive ? "active" : ""}`}
          >
            {tab.name}
          </NavLink>
        ))}
      </div>

      {/* Content for active tab */}
      <div className="tab-content">
        <Outlet />
      </div>
    </div>
  );
}

export default ClinicInfoLayout;