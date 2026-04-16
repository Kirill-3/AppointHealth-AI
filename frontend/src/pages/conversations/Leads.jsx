import { useAuth } from "../../context/AuthContext";
import { useSearchParams } from "react-router";
import { fetchLeads } from "../../api/leadsApi";
import { useEffect, useState } from "react";
import "../../styles/Conversations.css"; // To insure consistent styling with conversations list


function Leads() {
	const { logout } = useAuth();
  const [searchParams] = useSearchParams();
  const clinicId = searchParams.get('clinic_id') || '';
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchLeads(clinicId);
        if (cancelled) return;
        setLeads(Array.isArray(data) ? data : []);
      } catch (err) {
        if (cancelled) return;
        if (err.status === 401) {
          await logout();
          return;
        }
        setError(err.message || "Unable to load leads.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [logout, clinicId]);

  if (loading) return <p className="loading-text">Loading leads...</p>;

  if (error) {
    return (
      <div className="leads-page">
        <h1>Leads</h1>
        <p className="error-text" role="alert">{error}</p>
      </div>
    );
  }

	return (
    <div className="leads-page">
      <h1>Leads</h1>
      {leads.length === 0 ? (
        <p>You don't have any leads.</p>
      ) : (
        <ul className="conversations-list">
          {leads.map((lead) => (
            <li key={lead.lead_id} className="conversation-card">
              <div className="conversation-field">
                <strong>Name:</strong> {lead.customer_name}
              </div>
              <div className="conversation-field">
                <strong>Details:</strong> {lead.qualifying_detail || "None"}
              </div>
              <div className="conversation-field">
                <strong>Preferred Contact Time:</strong>{" "}
                {lead.preferred_contact_datetime 
                  ? new Date(lead.preferred_contact_datetime).toLocaleString() 
                  : "Not set"}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Leads;