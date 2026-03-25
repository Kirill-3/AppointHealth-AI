import { useEffect, useState } from "react";
import "../../styles/ClinicInfo.css";

function ClinicStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="staff-container">
      <h1>Staff</h1>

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
                <td>{member.staff_name}</td>
                <td>{member.role_name}</td>
                <td>{member.staff_email}</td>
               <td>
                  {member.outlook_calendar_link ? (
                    <a
                      href={member.outlook_calendar_link}
                      target="_blank"
                      rel="noreferrer"
                      title="Open calendar"
                    >
                      View
                    </a>
                  ) : (
                    <span style={{ color: "#aaa" }} title="Calendar not set up yet">
                      View
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ClinicStaff;