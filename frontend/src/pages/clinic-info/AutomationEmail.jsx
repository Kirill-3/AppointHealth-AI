import { useEffect, useState } from "react";
import "../../styles/AutomationEmail.css";

function AutomationEmail() {
   const [templates, setTemplates] = useState([]);
  const [activeTemplateId, setActiveTemplateId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/clinic-info/automation-emails/")
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch templates");
        }
        return res.json();
      })
      .then((data) => {
        setTemplates(data);
        if (data.length > 0) {
          setActiveTemplateId(data[0].email_id);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching automation emails:", err);
        setLoading(false);
      });
  }, []);

const activeTemplate = templates.find(
    (template) => template.email_id === activeTemplateId
  );

  const handleChange = (e) => {
    const updatedBody = e.target.value;

    setTemplates((prevTemplates) =>
      prevTemplates.map((template) =>
        template.email_id === activeTemplateId
          ? { ...template, body: updatedBody }
          : template
      )
    );
  };

const handleSave = () => {
if (!activeTemplate) return;

    console.log("Saving template:", activeTemplate);

    fetch(`http://127.0.0.1:8000/api/clinic-info/automation-emails/${activeTemplate.email_id}/`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        template_name: activeTemplate.template_name,
        template_key: activeTemplate.template_key,
        subject: activeTemplate.subject,
        body: activeTemplate.body,
        trigger_type: activeTemplate.trigger_type,
        trigger_offset_minutes: activeTemplate.trigger_offset_minutes,
        is_active: activeTemplate.is_active,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to save template");
        }
        return res.json();
      })
      .then((data) => {
        setTemplates((prevTemplates) =>
          prevTemplates.map((template) =>
            template.email_id === data.email_id ? data : template
          )
        );

        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      })
      .catch((err) => {
        console.error("Error saving automation email:", err);
      });
  };

  if (loading) return <p>Loading templates...</p>;
  if (!activeTemplate) return <p>No templates found.</p>;

  return (
    <section className="automation-section">
      <div className="automation-card">
        <h2 className="automation-card-title">Automation Emails</h2>

        <div className="automation-layout">
          {/* Left side menu for choosing which email template to edit */}
          <div className="automation-sidebar">
            {templates.map((template) => (
              <button
                key={template.email_id}
                className={
                  activeTemplateId === template.email_id
                    ? "side-btn active"
                    : "side-btn"
                }
                onClick={() => setActiveTemplateId(template.email_id)}
              >
                {template.template_name}
              </button>
            ))}
          </div>

          {/* Right side editor */}
          <div className="automation-editor">
            <h3 className="automation-editor-title">{activeTemplate.template_name}</h3>

            <label className="automation-label">Subject</label>
              <input
              className="automation-input"
              value={activeTemplate.subject}
              onChange={(e) => {
                const updatedSubject = e.target.value;
                setTemplates((prevTemplates) =>
                  prevTemplates.map((template) =>
                    template.email_id === activeTemplateId
                      ? { ...template, subject: updatedSubject }
                      : template
                  )
                );
              }}
            />

            <label className="automation-label">Email Template</label>
            <textarea
              className="automation-textarea"
              value={activeTemplate.body}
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