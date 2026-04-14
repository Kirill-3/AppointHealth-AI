import React from "react";

export default function AppointmentTesting() {

  const createAppointment = async () => {
    const payload = {
      customer_id: "f0000000-0000-0000-0000-000000000001",
      clinic_id: "c0000000-0000-0000-0000-000000000001",
      staff_id: "e0000000-0000-0000-0000-000000000001",
      appointment_type_id: "d0000000-0000-0000-0000-000000000001",

      appointment_datetime: "2026-04-14T10:00:00Z",

      reminder_sent: false,
      appointment_status: "going ahead",
      notes: "Test appointment created from frontend",
      conversation_id: "b1000000-0000-0000-0000-000000000001",
      pushed_to_calendar: false
    };

    console.log("Sending appointment payload:", payload);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/appointments/create/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const text = await res.text(); 

      let data;
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }

      console.log("Raw response:", text);
      console.log("Parsed response:", data);

      if (!res.ok) {
        console.error("Server rejected request:", data);
        return;
      }

      console.log("Appointment created successfully!");

    } catch (err) {
      console.error("Network or fetch error:", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Appointment API Test</h1>

      <button
        onClick={createAppointment}
        style={{
          padding: "10px 20px",
          background: "#4CAF50",
          color: "white",
          border: "none",
          cursor: "pointer"
        }}
      >
        Create Appointment
      </button>
    </div>
  );
}