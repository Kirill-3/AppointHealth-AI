import React from "react";

export default function AppointmentTesting() {

  const createAppointment = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/appointments/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          staff_id: "YOUR_STAFF_UUID",
          start_time: "2026-04-14T10:00:00Z",
          end_time: "2026-04-14T10:30:00Z"
        }),
      });

      const data = await res.json();
      console.log("Response:", data);
    } catch (err) {
      console.error("Error:", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Appointment Testing Page</h1>

      <button onClick={createAppointment}>
        Create Appointment
      </button>
    </div>
  );
}