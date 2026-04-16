import { NavLink, Outlet, useSearchParams } from 'react-router'
import "../../styles/Conversations.css";

function ConversationsLayout() {
  const [searchParams] = useSearchParams()
  const clinicId = searchParams.get('clinic_id') || ''
  const suffix = clinicId ? `?clinic_id=${encodeURIComponent(clinicId)}` : ''

  return (
    <div className="conversations-container">
      <div className="tabs">
        <NavLink
          to={`/conversations${suffix}`}
          end
          className={({ isActive }) => `tab-button ${isActive ? "active" : ""}`}
        >
          Conversations
        </NavLink>

        <NavLink
          to={`/conversations/leads${suffix}`}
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