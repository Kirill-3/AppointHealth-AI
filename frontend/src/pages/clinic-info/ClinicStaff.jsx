import { useEffect, useState } from "react";
import "../../styles/ClinicInfo.css";

function ClinicStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedStaff, setEditedStaff] = useState({});
  const [newStaff, setNewStaff] = useState(null);

  const [popupMessage, setPopupMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null); // staffId pending delete

  const roles = [
    { id: "a0000000-0000-0000-0000-000000000001", name: "owner" },
    { id: "a0000000-0000-0000-0000-000000000002", name: "admin" },
    { id: "a0000000-0000-0000-0000-000000000003", name: "doctor" },
  ];


  // Fetch staff from API
  const fetchStaff = async () => {
    try {
      const res = await fetch("http://localhost:8000/api/clinic-info/staff/", {
        credentials: "include",
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to fetch staff");
      }

      const data = await res.json();
      setStaff(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const handleChange = (staffId, field, value) => {
    setEditedStaff((prev) => ({
      ...prev,
      [staffId]: { ...prev[staffId], [field]: value },
    }));
  };

  const validateStaff = (staffObj) => {
    if (!staffObj.staff_name || staffObj.staff_name.trim() === "") return "Staff name is required";
    if (!staffObj.staff_email || staffObj.staff_email.trim() === "") return "Email is required";
    if (!/\S+@\S+\.\S+/.test(staffObj.staff_email)) return "Invalid email format";
    return null;
  };

  // Save edits or add new staff
  const handleSave = async () => {
    try {
      // Update existing staff
      for (const [staffId, data] of Object.entries(editedStaff)) {
        const error = validateStaff(data);
        if (error) {
          setPopupMessage(error);
          setShowPopup(true);
          return;
        }

        const payload = { ...data };
        if (payload.role_name) {
          const roleObj = roles.find((r) => r.name === payload.role_name);
          if (roleObj) payload.role_id = roleObj.id;
          delete payload.role_name;
        }

        await fetch("http://localhost:8000/api/clinic-info/staff/update/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ staff_id: staffId, ...payload }),
        });
      }

      // Add new staff
      if (newStaff) {
        const error = validateStaff(newStaff);
        if (error) {
          setPopupMessage(error);
          setShowPopup(true);
          return;
        }

        const roleObj = roles.find((r) => r.name === newStaff.role_name);

        const payload = {
          ...newStaff,
          role_id: roleObj?.id,
          outlook_calendar_link: newStaff.outlook_calendar_link || null,
        };

        const response = await fetch("http://localhost:8000/api/clinic-info/staff/create/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          const errorData = await response.json();
          console.error(errorData);
          throw new Error("Failed to create staff");
        }
      }

      // Refresh staff list from API to ensure sync
      await fetchStaff();

      // Reset editing state
      setEditedStaff({});
      setNewStaff(null);
      setIsEditing(false);

      setPopupMessage("Changes saved successfully!");
      setShowPopup(true);
    } catch (err) {
      console.error(err);
      setPopupMessage("Error saving changes.");
      setShowPopup(true);
    }
  };

  // Ask user to confirm delete
  const requestDelete = (staffId) => {
    setConfirmDelete(staffId);
    setPopupMessage("Are you sure you want to delete this staff member?");
    setShowPopup(true);
  };

  // Actually delete staff
  const handleDelete = async () => {
    if (!confirmDelete) return;

    try {
      const response = await fetch("http://localhost:8000/api/clinic-info/staff/delete/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ staff_id: confirmDelete }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete staff");
      }

      setStaff((prev) => prev.filter((s) => s.staff_id !== confirmDelete));
      setEditedStaff((prev) => {
        const copy = { ...prev };
        delete copy[confirmDelete];
        return copy;
      });

      setPopupMessage("Staff deleted successfully!");
    } catch (err) {
      console.error(err);
      setPopupMessage("Error deleting staff.");
    } finally {
      setConfirmDelete(null);
      setShowPopup(true);
    }
  };

  if (loading) return <p>Loading staff...</p>;

  return (
    <div className="staff-container">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
        <h1>Staff</h1>
        <button
          className="edit-btn"
          onClick={() => {
            if (isEditing) {
              setEditedStaff({});
              setNewStaff(null);
              setIsEditing(false);
            } else {
              setIsEditing(true);
            }
          }}
        >
          {isEditing ? "Cancel" : "Edit"}
        </button>
      </div>

      <div className="clinic-card">
        {staff.length === 0 && !isEditing ? (
          <p style={{ textAlign: "center", color: "#888", padding: "2rem 0" }}>
            You don't have any staff added.
          </p>
        ) : (
        <table className="staff-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Calendar</th>
              {isEditing && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr key={member.staff_id}>
                <td>
                  {isEditing ? (
                    <input
                      value={editedStaff[member.staff_id]?.staff_name ?? member.staff_name}
                      onChange={(e) => handleChange(member.staff_id, "staff_name", e.target.value)}
                    />
                  ) : (
                    member.staff_name
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <select
                      value={editedStaff[member.staff_id]?.role_name ?? member.role_name}
                      onChange={(e) => handleChange(member.staff_id, "role_name", e.target.value)}
                    >
                      {roles.map((role) => (
                        <option key={role.id} value={role.name}>
                          {role.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    member.role_name
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      value={editedStaff[member.staff_id]?.staff_email ?? member.staff_email}
                      onChange={(e) => handleChange(member.staff_id, "staff_email", e.target.value)}
                    />
                  ) : (
                    member.staff_email
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      value={editedStaff[member.staff_id]?.google_calendar_link ?? member.google_calendar_link ?? ""}
                      onChange={(e) => handleChange(member.staff_id, "google_calendar_link", e.target.value)}
                    />
                  ) : member.google_calendar_link ? (
                    <a href={member.google_calendar_link} target="_blank" rel="noreferrer">
                      View
                    </a>
                  ) : (
                    <span style={{ color: "#aaa" }}>—</span>
                  )}
                </td>
                {isEditing && (
                  <td>
                    <button
                      className="edit-btn"
                      style={{ background: "#d9534f" }}
                      onClick={() => requestDelete(member.staff_id)}
                    >
                      🗑 Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}

            {newStaff && (
              <tr>
                <td>
                  <input
                    placeholder="Name"
                    value={newStaff.staff_name}
                    onChange={(e) => setNewStaff({ ...newStaff, staff_name: e.target.value })}
                  />
                </td>
                <td>
                  <select
                    value={newStaff.role_name}
                    onChange={(e) => setNewStaff({ ...newStaff, role_name: e.target.value })}
                  >
                    {roles.map((role) => (
                      <option key={role.id} value={role.name}>
                        {role.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <input
                    placeholder="Email"
                    value={newStaff.staff_email}
                    onChange={(e) => setNewStaff({ ...newStaff, staff_email: e.target.value })}
                  />
                </td>
                <td>
                  <input
                    placeholder="Calendar URL (optional)"
                    value={newStaff.outlook_calendar_link}
                    onChange={(e) => setNewStaff({ ...newStaff, outlook_calendar_link: e.target.value })}
                  />
                </td>
                <td></td>
              </tr>
            )}
          </tbody>
        </table>
        )}

        {isEditing && (
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "10px" }}>
            <div>
              {!newStaff ? (
                <button
                  className="edit-btn"
                  onClick={() =>
                    setNewStaff({ staff_name: "", role_name: "doctor", staff_email: "", outlook_calendar_link: "" })
                  }
                >
                  + Add Staff
                </button>
              ) : (
                <button className="edit-btn" onClick={() => setNewStaff(null)} style={{ background: "#666" }}>
                  Cancel
                </button>
              )}
            </div>
            <button className="edit-btn" onClick={handleSave}>
              Save Changes
            </button>
          </div>
        )}
      </div>

      {showPopup && (
        <div className="popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="popup-box" onClick={(e) => e.stopPropagation()}>
            <button className="popup-close" onClick={() => setShowPopup(false)}>
              ×
            </button>
            <p>{popupMessage}</p>
            {confirmDelete && (
              <div style={{ marginTop: "1rem", display: "flex", justifyContent: "space-around" }}>
                <button className="edit-btn" style={{ background: "#d9534f" }} onClick={handleDelete}>
                  Yes, Delete
                </button>
                <button
                  className="edit-btn"
                  style={{ background: "#666" }}
                  onClick={() => {
                    setConfirmDelete(null);
                    setShowPopup(false);
                  }}
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ClinicStaff;