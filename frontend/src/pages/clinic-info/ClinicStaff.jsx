import { useEffect, useState } from "react";
import "../../styles/ClinicInfo.css";

function ClinicStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editedStaff, setEditedStaff] = useState({});
  const [popupMessage, setPopupMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const roles = [
    { id: "11111111-1111-1111-1111-111111111111", name: "owner" },
    { id: "22222222-2222-2222-2222-222222222222", name: "admin" },
    { id: "33333333-3333-3333-3333-333333333333", name: "doctor" },
  ];

  useEffect(() => {
    fetch(
      "http://127.0.0.1:8000/api/clinic-info/staff/?clinic_id=c0000000-0000-0000-0000-000000000001"
    )
      .then((res) => res.json())
      .then((data) => {
        setStaff(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading staff...</p>;

  const handleChange = (staffId, field, value) => {
    setEditedStaff((prev) => ({
      ...prev,
      [staffId]: { ...prev[staffId], [field]: value },
    }));
  };

  const handleSave = async () => {
    try {
      for (const [staffId, data] of Object.entries(editedStaff)) {
        const payload = { ...data };
        if (payload.role_name) {
          const roleObj = roles.find((r) => r.name === payload.role_name);
          if (roleObj) payload.role_id = roleObj.id;
          delete payload.role_name;
        }

        await fetch(
          "http://127.0.0.1:8000/api/clinic-info/staff/update/",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ staff_id: staffId, ...payload }),
          }
        );
      }

      const updatedStaff = staff.map((member) =>
        editedStaff[member.staff_id]
          ? { ...member, ...editedStaff[member.staff_id] }
          : member
      );
      setStaff(updatedStaff);
      setEditedStaff({});
      setIsEditing(false);
      setPopupMessage("Staff updated successfully!");
      setShowPopup(true);
    } catch (err) {
      console.error(err);
      setPopupMessage("Error saving changes.");
      setShowPopup(true);
    }
  };

  return (
    <div className="staff-container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
        }}
      >
        <h1>Staff</h1>
        <button
          className="edit-btn"
          onClick={() => {
            if (isEditing) {
              setEditedStaff({});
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
        <table className="staff-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Calendar</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((member) => (
              <tr key={member.staff_id}>
                <td>
                  {isEditing ? (
                    <input
                      value={
                        editedStaff[member.staff_id]?.staff_name ??
                        member.staff_name
                      }
                      onChange={(e) =>
                        handleChange(member.staff_id, "staff_name", e.target.value)
                      }
                    />
                  ) : (
                    member.staff_name
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <select
                      value={
                        editedStaff[member.staff_id]?.role_name ??
                        member.role_name
                      }
                      onChange={(e) =>
                        handleChange(member.staff_id, "role_name", e.target.value)
                      }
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
                      value={
                        editedStaff[member.staff_id]?.staff_email ??
                        member.staff_email
                      }
                      onChange={(e) =>
                        handleChange(member.staff_id, "staff_email", e.target.value)
                      }
                    />
                  ) : (
                    member.staff_email
                  )}
                </td>
                <td>
                  {isEditing ? (
                    <input
                      value={
                        editedStaff[member.staff_id]?.outlook_calendar_link ??
                        member.outlook_calendar_link ??
                        ""
                      }
                      placeholder="Paste calendar URL"
                      onChange={(e) =>
                        handleChange(
                          member.staff_id,
                          "outlook_calendar_link",
                          e.target.value
                        )
                      }
                    />
                  ) : member.outlook_calendar_link ? (
                    <a
                      href={member.outlook_calendar_link}
                      target="_blank"
                      rel="noreferrer"
                      title="Open calendar"
                    >
                      View
                    </a>
                  ) : (
                    <span
                      style={{ color: "#aaa" }}
                      title="Calendar not set up yet"
                    >
                      View
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isEditing && (
        <div style={{ textAlign: "right", marginTop: "10px" }}>
          <button className="edit-btn" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      )}

      {showPopup && (
        <div
          className="popup-overlay"
          onClick={() => setShowPopup(false)}
        >
          <div className="popup-box" onClick={(e) => e.stopPropagation()}>
            <button
              className="popup-close"
              onClick={() => setShowPopup(false)}
            >
              ×
            </button>
            <p>{popupMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default ClinicStaff;