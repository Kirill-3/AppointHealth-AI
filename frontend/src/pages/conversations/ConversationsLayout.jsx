import { NavLink, Outlet } from 'react-router'
import "../../styles/Conversations.css";

function ConversationsLayout() {
  return (
    <div className="conversations-container">
      <div className="tabs">
        <NavLink
          to="/conversations"
          end
          className={({ isActive }) => `tab-button ${isActive ? "active" : ""}`}
        >
          Conversations
        </NavLink>

        <NavLink
          to="/conversations/leads"
          className={({ isActive }) => `tab-button ${isActive ? "active" : ""}`}
        >
          Leads
        </NavLink>
      </div>

      <div className="tab-content">
        <Outlet />
      </div>
    </div>
  );
}

export default ConversationsLayout;