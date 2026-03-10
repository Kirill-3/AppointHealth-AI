import { useEffect, useState } from "react";
import "./AutomationEmail.css";


// For now we only save it in localStorage because the database has not been built yet.
function AutomationEmail() {
  // Main tab (confirmation or reminder)
  const [activeTab, setActiveTab] = useState("confirmation");

  // Sub template selection
  const [activeTemplate, setActiveTemplate] = useState("booked");

  // Stores all email templates
  const [templates, setTemplates] = useState({
    booked: "",
    reschedule: "",
    cancel: "",
    reminder24: "",
    reminder1: ""
  });

  // Used to show a short success message after saving
  const [saved, setSaved] = useState(false);

  // When the page loads, it fetches any previously saved email
  useEffect(() => {

    const storedTemplates = JSON.parse(localStorage.getItem("emailTemplates"));

    if (storedTemplates) {
      setTemplates(storedTemplates);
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

  // Handle textarea changes
  const handleChange = (e) => {

    setTemplates({
      ...templates,
      [activeTemplate]: e.target.value
    });

  };


  return (
    <section className="automation-section">

      <div className="automation-card">

        <h2 className="automation-card-title">Automation Emails</h2>


        {/* Navigation tabs */}
        <div className="automation-tabs">

          <button
            className={activeTab === "confirmation" ? "tab active" : "tab"}
            onClick={() => {
              setActiveTab("confirmation");
              setActiveTemplate("booked");
            }}
          >
            View/Edit Confirmation Emails
          </button>

          <button
            className={activeTab === "reminder" ? "tab active" : "tab"}
            onClick={() => {
              setActiveTab("reminder");
              setActiveTemplate("reminder24");
            }}
          >
            View/Edit Reminder Emails
          </button>

        </div>


        {/* SECOND LEVEL BUTTONS */}

        {activeTab === "confirmation" && (
          <div className="template-buttons">

            <button
              className={activeTemplate === "booked" ? "template-btn active" : "template-btn"}
              onClick={() => setActiveTemplate("booked")}
            >
              Booked Appointment
            </button>

            <button
              className={activeTemplate === "reschedule" ? "template-btn active" : "template-btn"}
              onClick={() => setActiveTemplate("reschedule")}
            >
              Reschedule Appointment
            </button>

            <button
              className={activeTemplate === "cancel" ? "template-btn active" : "template-btn"}
              onClick={() => setActiveTemplate("cancel")}
            >
              Cancel Appointment
            </button>

          </div>
        )}


        {activeTab === "reminder" && (
          <div className="template-buttons">

            <button
              className={activeTemplate === "reminder24" ? "template-btn active" : "template-btn"}
              onClick={() => setActiveTemplate("reminder24")}
            >
              24 Hour Reminder
            </button>

            <button
              className={activeTemplate === "reminder1" ? "template-btn active" : "template-btn"}
              onClick={() => setActiveTemplate("reminder1")}
            >
              1 Hour Reminder
            </button>

          </div>
        )}

        {/* TEXTAREA */}

        <textarea
          className="automation-textarea"
          value={templates[activeTemplate]}
          onChange={handleChange}
          rows="10"
        />


        <button className="automation-button" onClick={handleSave}>
          Save Email
        </button>

        {saved && <p className="automation-saved">Email saved.</p>}

      </div>

    </section>
  );
}

export default AutomationEmail;