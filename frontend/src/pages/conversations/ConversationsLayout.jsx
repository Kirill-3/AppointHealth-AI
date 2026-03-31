import { NavLink, Outlet } from 'react-router'
import "../../styles/Conversations.css";

function ConversationsLayout() {
  const tabs = [
    { name: 'Conversations', path: 'conversations-list' },
    { name: 'Leads', path: 'leads' },
  ];

  return (
    <div className="conversations-container">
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

export default ConversationsLayout;