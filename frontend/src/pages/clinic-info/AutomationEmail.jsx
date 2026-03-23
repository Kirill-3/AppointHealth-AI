import { useEffect, useState } from "react";
import "../../styles/AutomationEmail.css";


// For now we only save it in localStorage because the database has not been built yet.
function AutomationEmail() {

    const defaultTemplates = {
    booked: `Dear Customer,

Thank you for booking an appointment with Cardiff Chiropractors.

Your appointment has been confirmed for 03/04/2026 at 16:30.

Our address is Cardiff Chiropractors, Cardiff, CF12, 3QW. We have free parking on site.

If you need to make any changes, please contact us on our phone number: +447712345678.

Kind regards,
Cardiff Chiropractors`,

    rescheduled: `Dear Customer,

Your appointment with Cardiff Chiropractors has been rescheduled.

Your new appointment time is 05/04/2026 at 11:00.

Our address is Cardiff Chiropractors, Cardiff, CF12, 3QW. We have free parking on site.

If this new time does not suit you, please let us know.

Kind regards,
Cardiff Chiropractors`,

    cancelled: `Dear Customer,

Your appointment with Cardiff Chiropractors has been cancelled.

If you would like to arrange a new appointment, please contact us on +447712345678 and we will be happy to help.

Kind regards,
Cardiff Chiropractors`,

    reminder24: `Dear Customer,

This is a reminder that you have an appointment with Cardiff Chiropractors in 24 hours.

Appointment date: 03/04/2026
Appointment time: 16:30

Our address is Cardiff Chiropractors, Cardiff, CF12, 3QW. We have free parking on site.

Please contact us on +447712345678 if you need to make any changes.

Kind regards,
Cardiff Chiropractors`,

    reminder1: `Dear Customer,

This is a reminder that you have an appointment with Cardiff Chiropractors in 1 hour.

Our address is Cardiff Chiropractors, Cardiff, CF12, 3QW. We have free parking on site.

We look forward to seeing you soon.

Kind regards,
Cardiff Chiropractors`,
  };

   // Tracks which email type is selected on the left
  const [activeTemplate, setActiveTemplate] = useState("booked");

  // Stores all templates and starts with the example templates
  const [templates, setTemplates] = useState(defaultTemplates);

  // Used to show a short success message after saving
  const [saved, setSaved] = useState(false);

  // When the page loads, it fetches any previously saved email
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("emailTemplates"));

    if (stored) {
      setTemplates(stored);
    }
  }, []);

  // Saves the email into browser storage for now
const handleSave = () => {

    localStorage.setItem("emailTemplates", JSON.stringify(templates));

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2000);
  };

  // Update whichever template is currently selected
  const handleChange = (e) => {

    setTemplates({
      ...templates,
      [activeTemplate]: e.target.value
    });

  };

    // Returns the heading for the selected template
  const getTemplateTitle = () => {
    if (activeTemplate === "booked") return "Booked Appointment Email";
    if (activeTemplate === "rescheduled") return "Rescheduled Appointment Email";
    if (activeTemplate === "cancelled") return "Cancelled Appointment Email";
    if (activeTemplate === "reminder24") return "24 Hour Appointment Reminder";
    if (activeTemplate === "reminder1") return "1 Hour Appointment Reminder";
  };


  return (
    <section className="automation-section">

      <div className="automation-card">

        <h2 className="automation-card-title">Automation Emails</h2>


        <div className="automation-layout">
          {/* Left side menu for choosing which email template to edit */}
          <div className="automation-sidebar">
            <button
              className={activeTemplate === "booked" ? "side-btn active" : "side-btn"}
              onClick={() => setActiveTemplate("booked")}
            >
              Booked Appointment Email
            </button>

            <button
              className={activeTemplate === "rescheduled" ? "side-btn active" : "side-btn"}
              onClick={() => setActiveTemplate("rescheduled")}
            >
              Rescheduled Appointment Email
            </button>

            <button
              className={activeTemplate === "cancelled" ? "side-btn active" : "side-btn"}
              onClick={() => setActiveTemplate("cancelled")}
            >
              Cancelled Appointment Email
            </button>

            <button
              className={activeTemplate === "reminder24" ? "side-btn active" : "side-btn"}
              onClick={() => setActiveTemplate("reminder24")}
            >
              24 Hour Appointment Reminder
            </button>

            <button
              className={activeTemplate === "reminder1" ? "side-btn active" : "side-btn"}
              onClick={() => setActiveTemplate("reminder1")}
            >
              1 Hour Appointment Reminder
            </button>
          </div>

          {/* Right side editor */}
          <div className="automation-editor">
            <h3 className="automation-editor-title">{getTemplateTitle()}</h3>

            <label className="automation-label">Email Template</label>

            <textarea
              className="automation-textarea"
              value={templates[activeTemplate]}
              onChange={handleChange}
              rows="12"
            />

            <button className="automation-button" onClick={handleSave}>
              Save Email
            </button>

            {saved && <p className="automation-saved">Email saved.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

export default AutomationEmail;