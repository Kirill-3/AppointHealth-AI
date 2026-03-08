import { useState, useEffect } from "react";
import "./AutomationEmail.css";


// For now this only stores the email content locally in the browser (using localStorage) since we don't have a database yet.
function AutomationEmail() {
  const [emailText, setEmailText] = useState("");
  // Used to briefly show a confirmation message after saving
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const storedEmail = localStorage.getItem("automationEmail");

    if (storedEmail) {
      setEmailText(storedEmail);
    }
  }, []);

   // This simulates saving the template until we implement the backend by saving the current email text into localstorage.
  const handleSave = () => {
    localStorage.setItem("automationEmail", emailText);

    // Show a short confirmation message
    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2000);
  };

  return (
    <div className="automation-container">
      <h2 className="automation-title">Automation Email</h2>

      {/* Text area where the user writes their automated email */}
      <textarea
        className="automation-textarea"
        value={emailText}
        onChange={(e) => setEmailText(e.target.value)}
        placeholder="Write the automated email here..."
        rows="10"
      />

      {/* Button to save the email template */}
      <button className="automation-button" onClick={handleSave}>
        Save Email
      </button>

      {/* Small confirmation message shown after saving */}
      {saved && <p className="automation-saved">Email saved.</p>}
    </div>
  );
}

export default AutomationEmail;